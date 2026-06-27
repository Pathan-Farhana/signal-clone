from app.database import init_db, engine
from sqlmodel import Session
from app import models


def seed():
    init_db()
    with Session(engine) as session:
        # create users
        alice = models.User(username="alice", display_name="Alice")
        bob = models.User(username="bob", display_name="Bob")
        carol = models.User(username="carol", display_name="Carol")
        dave = models.User(username="dave", display_name="Dave")
        session.add_all([alice, bob, carol, dave])
        session.commit()
        session.refresh(alice)
        session.refresh(bob)

        # create conversation between Alice and Bob
        conv = models.Conversation(title=None, is_group=False)
        session.add(conv)
        session.commit()
        session.refresh(conv)

        # members
        m1 = models.ConversationMember(conversation_id=conv.id, user_id=alice.id, is_admin=True)
        m2 = models.ConversationMember(conversation_id=conv.id, user_id=bob.id, is_admin=False)
        session.add_all([m1, m2])
        session.commit()

        # messages
        msg1 = models.Message(conversation_id=conv.id, sender_id=alice.id, content="Hey Bob!")
        msg2 = models.Message(conversation_id=conv.id, sender_id=bob.id, content="Hi Alice, hello from Bob.")
        session.add_all([msg1, msg2])
        session.commit()

        # create a group
        group = models.Conversation(title="Friends", is_group=True)
        session.add(group)
        session.commit()
        session.refresh(group)
        gm1 = models.ConversationMember(conversation_id=group.id, user_id=alice.id, is_admin=True)
        gm2 = models.ConversationMember(conversation_id=group.id, user_id=carol.id, is_admin=False)
        gm3 = models.ConversationMember(conversation_id=group.id, user_id=dave.id, is_admin=False)
        session.add_all([gm1, gm2, gm3])
        session.commit()

        gmsg = models.Message(conversation_id=group.id, sender_id=carol.id, content="Welcome to the group!")
        session.add(gmsg)
        session.commit()

        print("Seeded database with sample users, conversations, groups, and messages")


if __name__ == "__main__":
    seed()
