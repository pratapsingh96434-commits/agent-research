from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from core.database import Base

INITIAL_FREE_TOKENS = 1000


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # Token metering & subscription state
    token_balance = Column(Integer, default=INITIAL_FREE_TOKENS, nullable=False)
    plan_tier = Column(String, default="free", nullable=False)  # free | pro_monthly
    plan_expires_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    reports = relationship("Report", back_populates="owner")
    payment_orders = relationship("PaymentOrder", back_populates="owner")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    sources = Column(Text, default="[]")  # JSON list of source URLs
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    user_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="reports")


class PaymentOrder(Base):
    __tablename__ = "payment_orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    provider = Column(String, default="razorpay", nullable=False)
    gateway_order_id = Column(String, unique=True, index=True, nullable=False)
    gateway_payment_id = Column(String, nullable=True)
    pack_id = Column(String, nullable=False)  # e.g. "tokens_5000", "pro_monthly"
    tokens_to_credit = Column(Integer, nullable=False)
    amount_paise = Column(Integer, nullable=False)
    status = Column(String, default="created", nullable=False)  # created | paid | failed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    owner = relationship("User", back_populates="payment_orders")