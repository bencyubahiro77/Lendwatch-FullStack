from tortoise import BaseDBAsyncClient

RUN_IN_TRANSACTION = True


async def upgrade(db: BaseDBAsyncClient) -> str:
    return """
        CREATE TABLE IF NOT EXISTS "user" (
    "id" SERIAL NOT NULL PRIMARY KEY,
    "full_name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(100) NOT NULL UNIQUE,
    "password" VARCHAR(128) NOT NULL,
    "role" VARCHAR(5) NOT NULL DEFAULT 'User',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
COMMENT ON COLUMN "user"."role" IS 'ADMIN: Admin\nUSER: User';
CREATE TABLE IF NOT EXISTS "otp_codes" (
    "email" VARCHAR(255) NOT NULL PRIMARY KEY,
    "otp" VARCHAR(6) NOT NULL,
    "purpose" VARCHAR(14) NOT NULL DEFAULT 'login',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ NOT NULL
);
COMMENT ON COLUMN "otp_codes"."purpose" IS 'LOGIN: login\nPASSWORD_RESET: password_reset';
CREATE TABLE IF NOT EXISTS "borrowers" (
    "id" SERIAL NOT NULL PRIMARY KEY,
    "name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
    CONSTRAINT "uid_borrowers_user_id_add868" UNIQUE ("user_id", "phone")
);
CREATE TABLE IF NOT EXISTS "aerich" (
    "id" SERIAL NOT NULL PRIMARY KEY,
    "version" VARCHAR(255) NOT NULL,
    "app" VARCHAR(100) NOT NULL,
    "content" JSONB NOT NULL
);"""


async def downgrade(db: BaseDBAsyncClient) -> str:
    return """
        """


MODELS_STATE = (
    "eJztmu9v2jgYx/+VKK960q5aM9ZV1emktKUbtxUqoLfTuioyiQGriZ05ziia+N/PduL8Di"
    "OMttDxpoLHzxM/z+dx4m9cfugecaAbHN4EkOqn2g8dAw/yDzn7K00Hvp9ahYGBkSsdQ+Ux"
    "ChgFNuO2MXADyE0ODGyKfIYI5lYcuq4wEps7IjxJTSFG30JoMTKBbCrzuL3jZoQd+AAD9d"
    "W/t8YIuk4uTeSIuaXdYnNf2jqYXUpHMdvIsokbejh19udsSnDijTAT1gnEkAIGxeUZDUX6"
    "Iru4SlVRlGnqEqWYiXHgGISugKD/NQ6xLWrXwhA5h+JP62+9ARabYIGUJxjImidi4j+No9"
    "a71smb49YJd5HJJZZ3i6jiFEcUKKF0h/pCjgMGIg9JNkU55rNa8kuJ6PkU0GqkuaACWZ58"
    "kaziuAytMqRs0/Wk4Cpoa5L0wIPlQjxhU4Hv7dsl3P41++cfzP4B9/pDVEP4Go8WfjceMq"
    "IxATeFCT2A3CYgk4DNQPz5+twkwqPXr1dAyL1qEcqxPEIfBMGM0IobvJ5iNmY3V+ORcbIK"
    "SuOkHqUYy6OkxK25q9s49CTKDs8JYBuWkKrYp8Opq00nD1Q3L6463VPNdDyEv+KbQbt/qi"
    "WuDTGvcsvX3/Cl292mUECwACtjvuAjDHmwesXmIwuQnTj0UH3Y0hXMa3B62J3Hz5klbIed"
    "q/ZgaF5di0q8IPjmSkTmsC1GDGmdF6wHx4VGJBfRPneGHzTxVfvS67YlQRKwCZUzpn7DL7"
    "rICYSMWJjMLOBkHonKqsDkGhv6zpqNzUfuG/usjZXJCxE5vs9oH2EYAft+Bqhj5UbSBTAi"
    "lJIZpEG5/2dx6OXHPnSBZFvudKyjz+LLbGefF2rxKmsWGTFIHbPykGd4RQvAYCKzFnOLmW"
    "IkveG1XvHGIcxLXzgI83mmvNLne+v4vdTdBgVy/dsH72oToLH7bmq84xVwFh+NKczjklAO"
    "KX84ri3wMuFPqPFcMkG4QuR96r0XIk8Of8XX5mDwude/sPrtQXt4qil9b/GNALJ1hN9Rax"
    "V53apX16299nuREqGs/eCDj/jV1mhsPnI3G7sjjVRllzrZQO09pspJhF+F1MmKwnq9k1Og"
    "m9U7t8nprc9XKNTvdv/Y9RefZo98xtr0eHV/slo6aolWagOGScCOQlzlaNWoP1k1Sgere8"
    "HyQgXL/rDqRTQ2Tj7TV75JW4223EzEz/fdLWnfBrbekubLMywDvCQUogn+COeld+Tqczz1"
    "/4bt41d3hsfNFMwSDZddGrw8XhRk0QZqDs7Ni7a+eB6dbEKK7KleoZLjkaUaGaQ++58hbN"
    "lNuUwPf+evNfG5+apyLhOyo4LuMVSxuDUaQIzddxPgo/zagM/IIK4QTv8Met0aNZyGFEDe"
    "YF7grYNs9kpzUcDuthPrEoqi6pw4UvAOrsz/ilzPP/XOiqpHXOCsakt+yu1l8T/Gn3DQ"
)
