from tortoise import BaseDBAsyncClient


async def upgrade(conn: BaseDBAsyncClient) -> str:
    return """
        -- Add phone_number column with default value for existing users
        ALTER TABLE "user" ADD COLUMN "phone_number" VARCHAR(10) DEFAULT '0000000000' NOT NULL;
        
        -- Update existing users with unique phone numbers (using their ID to ensure uniqueness)
        UPDATE "user" SET "phone_number" = LPAD(CAST(id AS VARCHAR), 10, '0') WHERE "phone_number" = '0000000000';
        
        -- Add unique constraint to phone_number
        ALTER TABLE "user" ADD CONSTRAINT "uid_user_phone_n_a5a4e5" UNIQUE ("phone_number");
    """


async def downgrade(conn: BaseDBAsyncClient) -> str:
    return """
        -- Remove unique constraint
        ALTER TABLE "user" DROP CONSTRAINT IF EXISTS "uid_user_phone_n_a5a4e5";
        
        -- Remove phone_number column
        ALTER TABLE "user" DROP COLUMN "phone_number";
    """
