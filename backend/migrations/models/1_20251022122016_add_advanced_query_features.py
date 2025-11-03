from tortoise import BaseDBAsyncClient

RUN_IN_TRANSACTION = True


async def upgrade(db: BaseDBAsyncClient) -> str:
    return """
        CREATE TABLE IF NOT EXISTS "loans" (
    "id" SERIAL NOT NULL PRIMARY KEY,
    "amount" DECIMAL(12,2) NOT NULL,
    "due_date" DATE NOT NULL,
    "status" VARCHAR(7) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "borrower_id" INT NOT NULL REFERENCES "borrowers" ("id") ON DELETE CASCADE
);
COMMENT ON COLUMN "loans"."status" IS 'PENDING: pending\nPAID: paid\nOVERDUE: overdue';"""


async def downgrade(db: BaseDBAsyncClient) -> str:
    return """
        DROP TABLE IF EXISTS "loans";"""


MODELS_STATE = (
    "eJztml1v4jgUhv9KlKuuxFZDlmkr7lJIZ9gpUAGdWU1bRSYxEDWxM4mzFI3472s7CflmCQ"
    "sdwuYOjn1i+zl2/J4DP0UL69B0Lx9d6Iht4aeIgAXph4S9IYjAtiMrMxAwNXlHL+wxdYkD"
    "NEJtM2C6kJp06GqOYRMDI2pFnmkyI9ZoRwPNI5OHjB8eVAmeQ7Lg83h6oWYD6fANuuFX+1"
    "WdGdDUE9M0dDY2t6tkZXNbD5E73pGNNlU1bHoWijrbK7LAaNPbQIRZ5xBBBxDIHk8cj02f"
    "zS5YZbgif6ZRF3+KMR8dzoBnkthyd2SgYcT40dm4fIFzNsrvUrN13br546p1Q7vwmWws12"
    "t/edHafUdOYDAR17wdEOD34BgjbjM6qsq/ZPB1FsDJ55dwSmGkk09jDKFt4xgaIpDR5jkQ"
    "SQu8qSZEc7Jg+D5+3MLtqzzqfJZHF7TXb2w1mG5of5cPgibJb2NwI5jQAoZZBuTG4TAQj7"
    "4ZEwibHz7sgJD2KkTI25IIbeC6S+zknOZiinGfau7GpnSzC0rpphgla0uidLBZcKoV5Fkc"
    "ZY/OCSANZpCGvu+HUwxvmCRQUe72e4O2IOuWgZ7R41gZtYVN15KYdznyxQc+c9w1BzIIKi"
    "BZzF3aQgwL5u/YpGcKsh64XoYfTnQH0zXoQ2SugvfMFraTXl8ZT+T+A1uJ5bo/TI5Iniis"
    "ReLWVcp6cZUKxOYhwrfe5LPAvgrfhwOFE8QumTt8xKjf5LvI5gQ8glWElyrQY6/E0BqCSQ"
    "TWs/U9A5v0rAP7SwPLJ88U4+w1pn2YYQq01yVwdDXREm2AKXYcvISOm43/beB692UETcDZ"
    "ZiMdiObb4DGnGed1uHlDaxwZlnARs2yTJVlpC0BgzmfNxmYjBUiGkwcxJ71g5q3ZBSY2nS"
    "ld6a9LMf5f6u6AArk4+6BRLQM06F5NjXe1A870qzGCeZURyp5DX457C7yY+ztqPBPPDZQj"
    "8u6Hn5jI483P6EEej78NR111pIyVSVsI9b1KLwJI9hF+zdYu8rpVrK5btfY7S4mQ1X7wzT"
    "bo0/YIbNKzmoGtSCDDZWciWULtHVPlbIRfjtSJi8JivZNQoIfVO0+bUq1NdygUX+oa63Fr"
    "rGXLq3VlNVNq8XdqCYYbh4pC3KW0KhVXVqVMYbUWLGcqWOpi1VkENph8LK70klZLXbkxj3"
    "+/d08kfAe4ejOaL8kwC/AOO9CYoy9wlcmR8+t44e8Np8evqIZHzQ5YbjRcfGvQ5dFFQeJf"
    "oPK4I3cVcb1LVdTEAP3Hiug9fUS1SB61Gspx5OQIIabi/GATi/rvFqf2PtqWCgALeyjvoo"
    "aaYQEzn1/klL6jfa/LwPukD1Yer67S6fXl+4um1JD4PUtvX8N/MYUat5URsjrdskyT5Kud"
    "fIJxn206p3oEqU5J8aGXGfFyXtO71YUj73csC9sQ6QxABpH4oAy6vcGnthB0YcXhXpeVhA"
    "39GQ2/KqPuo9IW8N/QoTHepzS87TyHm/C6MM+6rtOss1TjdZp1poHNpFlhobVcqpXyqtOt"
    "BMsDpFzV/OtEI5V2pbZJ2dTrmKmHDB1DW4g5yUfQ0tiWfoCoT51/nNgBbWzJP6hOcoMEfd"
    "dKesylorX0Y/wgwY5GCYhB92oCPMofvemIBOalwn+Oh4MChRy5pEA+IrrAJ93QSEMwDZe8"
    "nCbWLRTZqhOCKYR30Zf/SnPt3A9v00qIPeA273p+z+tl/Q+0asXo"
)
