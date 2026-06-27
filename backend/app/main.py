from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, Body
from fastapi.middleware.cors import CORSMiddleware
import os
from sqlmodel import Session, select
from backend.app.database import init_db, engine
from backend.app import models
from typing import Dict, Any

app = FastAPI(title="Signal Clone - Backend")

# Configure CORS
origins_env = os.environ.get("FRONTEND_ORIGINS")
if origins_env:
    origins = [o.strip() for o in origins_env.split(',') if o.strip()]
else:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()


@app.get("/")
def root():
    return {"status": "ok", "service": "signal-clone backend"}


@app.get("/health")
def health():
    return {"status": "ok"}


# --- Mocked Auth ---
@app.post("/auth/register")
def auth_register(username: str = Body(...), phone: str = Body(None)):
    # create user and return mocked OTP
    user = models.User(username=username, phone=phone, display_name=username)
    with Session(engine) as session:
        session.add(user)
        session.commit()
        session.refresh(user)
        return {"user_id": user.id, "otp": "123456"}


@app.post("/auth/verify")
def auth_verify(user_id: int = Body(...), otp: str = Body(...)):
    # accept any otp == '123456'
    if otp != "123456":
        raise HTTPException(status_code=400, detail="Invalid OTP")
    token = f"token-{user_id}"
    return {"token": token, "user_id": user_id}


# --- Users & Contacts ---
@app.get("/users/")
def list_users():
    with Session(engine) as session:
        users = session.exec(select(models.User)).all()
        return users


@app.get("/users/{user_id}")
def get_user(user_id: int):
    with Session(engine) as session:
        user = session.get(models.User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user


@app.post("/contacts/")
def add_contact(owner_id: int = Body(...), contact_user_id: int = Body(...), nickname: str = Body(None)):
    contact = models.Contact(owner_id=owner_id, contact_user_id=contact_user_id, nickname=nickname)
    with Session(engine) as session:
        session.add(contact)
        session.commit()
        session.refresh(contact)
        return contact


@app.get("/contacts/")
def list_contacts(owner_id: int):
    with Session(engine) as session:
        contacts = session.exec(select(models.Contact).where(models.Contact.owner_id == owner_id)).all()
        return contacts


# --- Conversations ---
@app.post("/conversations/")
def create_conversation(title: str = Body(None), is_group: bool = Body(False), member_ids: list[int] = Body(default=[])):
    conv = models.Conversation(title=title, is_group=is_group)
    with Session(engine) as session:
        session.add(conv)
        session.commit()
        session.refresh(conv)
        for uid in member_ids:
            mem = models.ConversationMember(conversation_id=conv.id, user_id=uid, is_admin=False)
            session.add(mem)
        session.commit()
        return conv


@app.get("/conversations/")
def list_conversations():
    with Session(engine) as session:
        convs = session.exec(select(models.Conversation)).all()
        return convs


@app.get("/conversations/{conv_id}")
def get_conversation(conv_id: int):
    with Session(engine) as session:
        conv = session.get(models.Conversation, conv_id)
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
        members = session.exec(select(models.ConversationMember).where(models.ConversationMember.conversation_id == conv_id)).all()
        return {"conversation": conv, "members": members}


@app.post("/conversations/{conv_id}/members")
def add_conversation_member(conv_id: int, user_id: int = Body(...), is_admin: bool = Body(False)):
    with Session(engine) as session:
        conv = session.get(models.Conversation, conv_id)
        user = session.get(models.User, user_id)
        if not conv or not user:
            raise HTTPException(status_code=404, detail="Conversation or user not found")
        member = models.ConversationMember(conversation_id=conv_id, user_id=user_id, is_admin=is_admin)
        session.add(member)
        session.commit()
        session.refresh(member)
        return member


@app.delete("/conversations/{conv_id}/members/{user_id}")
def remove_conversation_member(conv_id: int, user_id: int):
    with Session(engine) as session:
        stmt = select(models.ConversationMember).where(models.ConversationMember.conversation_id == conv_id, models.ConversationMember.user_id == user_id)
        member = session.exec(stmt).first()
        if not member:
            raise HTTPException(status_code=404, detail="Member not found")
        session.delete(member)
        session.commit()
        return {"status": "removed"}


@app.put("/conversations/{conv_id}/members/{user_id}")
def update_conversation_member(conv_id: int, user_id: int, is_admin: bool = Body(...)):
    with Session(engine) as session:
        stmt = select(models.ConversationMember).where(models.ConversationMember.conversation_id == conv_id, models.ConversationMember.user_id == user_id)
        member = session.exec(stmt).first()
        if not member:
            raise HTTPException(status_code=404, detail="Member not found")
        member.is_admin = bool(is_admin)
        session.add(member)
        session.commit()
        session.refresh(member)
        return member


# --- Messages ---
@app.post("/messages/")
def send_message(message: models.Message):
    with Session(engine) as session:
        user = session.get(models.User, message.sender_id)
        conv = session.get(models.Conversation, message.conversation_id)
        if not user or not conv:
            raise HTTPException(status_code=400, detail="Invalid sender or conversation")
        session.add(message)
        session.commit()
        session.refresh(message)
        return message


@app.get("/conversations/{conv_id}/messages")
def list_messages(conv_id: int, limit: int = 50, offset: int = 0):
    with Session(engine) as session:
        msgs = session.exec(
            select(models.Message).where(models.Message.conversation_id == conv_id).order_by(models.Message.created_at.desc()).limit(limit).offset(offset)
        ).all()
        return list(reversed(msgs))


@app.post("/messages/{message_id}/receipt")
def add_receipt(message_id: int, user_id: int = Body(...), receipt_type: str = Body("delivered")):
    receipt = models.MessageReceipt(message_id=message_id, user_id=user_id, receipt_type=receipt_type)
    with Session(engine) as session:
        session.add(receipt)
        session.commit()
        session.refresh(receipt)
        return receipt


clients: Dict[str, list[WebSocket]] = {}


@app.websocket("/ws/{conversation_id}/{user_id}")
async def websocket_endpoint(websocket: WebSocket, conversation_id: int, user_id: int):
    await websocket.accept()
    key = f"{conversation_id}"
    if key not in clients:
        clients[key] = []
    clients[key].append(websocket)
    try:
        while True:
            payload: Dict[str, Any] = await websocket.receive_json()
            event = payload.get("event")
            data = payload.get("data")
            # handle message send
            if event == "message.send":
                # persist message
                msg = models.Message(conversation_id=conversation_id, sender_id=user_id, content=data.get("content"))
                with Session(engine) as session:
                    session.add(msg)
                    session.commit()
                    session.refresh(msg)
                    out = {"event": "message.receive", "data": {"id": msg.id, "conversation_id": msg.conversation_id, "sender_id": msg.sender_id, "content": msg.content, "created_at": msg.created_at.isoformat()}}
                # broadcast
                for ws in clients.get(key, []):
                    await ws.send_json(out)
            elif event in ("typing.start", "typing.stop"):
                out = {"event": "typing.update", "data": {"user_id": user_id, "is_typing": event == "typing.start"}}
                for ws in clients.get(key, []):
                    await ws.send_json(out)
            elif event == "receipt":
                # data: {message_id, type}
                receipt = models.MessageReceipt(message_id=data.get("message_id"), user_id=user_id, receipt_type=data.get("type", "delivered"))
                with Session(engine) as session:
                    session.add(receipt)
                    session.commit()
                    session.refresh(receipt)
                out = {"event": "receipt.update", "data": {"message_id": data.get("message_id"), "user_id": user_id, "type": receipt.receipt_type}}
                for ws in clients.get(key, []):
                    await ws.send_json(out)
            else:
                # echo unknown events
                for ws in clients.get(key, []):
                    await ws.send_json({"event": "unknown", "data": payload})
    except WebSocketDisconnect:
        clients[key].remove(websocket)
