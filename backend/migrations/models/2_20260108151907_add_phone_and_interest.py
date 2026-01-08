from tortoise import BaseDBAsyncClient

RUN_IN_TRANSACTION = True


async def upgrade(db: BaseDBAsyncClient) -> str:
    return """
        -- User table changes
        ALTER TABLE "user" ADD COLUMN "phone_number" VARCHAR(10) DEFAULT '0000000000' NOT NULL;
        UPDATE "user" SET "phone_number" = LPAD(CAST(id AS VARCHAR), 10, '0') WHERE "phone_number" = '0000000000';
        ALTER TABLE "user" ADD CONSTRAINT "uid_user_phone_n_a5a4e5" UNIQUE ("phone_number");
        ALTER TABLE "user" ADD "interest_rate" DECIMAL(5,2) NOT NULL DEFAULT 0;

        -- Loan table changes
        ALTER TABLE "loans" ADD COLUMN "interest_rate" DECIMAL(5,2) DEFAULT 0 NOT NULL;
        ALTER TABLE "loans" ADD COLUMN "total_payable" DECIMAL(12,2) DEFAULT 0 NOT NULL;
        UPDATE "loans" SET "total_payable" = "amount";
    """


async def downgrade(db: BaseDBAsyncClient) -> str:
    return """
        DROP INDEX IF EXISTS "uid_user_phone_n_c3c403";
        ALTER TABLE "loans" DROP COLUMN "total_payable";
        ALTER TABLE "loans" DROP COLUMN "interest_rate";
        ALTER TABLE "user" DROP COLUMN "phone_number";
        ALTER TABLE "user" DROP COLUMN "interest_rate";"""


MODELS_STATE = (
    "eJztm21vozgQgP8K4lNPylUtl74o32hCd3PbJlWS7p62rZADbooKNgvm2mjV/362gfDOQj"
    "ZpQ45vzdiD7WcGe2ZMf4oW1qHpHt660BF7wk8RAQvSPxLyjiAC246kTEDA3OQdvbDH3CUO"
    "0AiVPQLThVSkQ1dzDJsYGFEp8kyTCbFGOxpoEYk8ZPzwoErwApInPo+7Byo2kA5foRv+tJ"
    "/VRwOaemKahs7G5nKVLG0uGyJyyTuy0eaqhk3PQlFne0meMFr1NhBh0gVE0AEEsscTx2PT"
    "Z7MLVhmuyJ9p1MWfYkxHh4/AM0lsuRUZaBgxfnQ2Ll/ggo3yp3TcPeue/3XaPadd+ExWkr"
    "M3f3nR2n1FTmA0E994OyDA78ExRtwe6agq/5HB138CTj6/hFIKI518GmMIrYxjKIhARs6z"
    "IZIWeFVNiBbkieE7OSnh9lWe9D/LkwPa6w+2Gkwd2vfyUdAk+W0MbgQTWsAw64BcKWwG4t"
    "adMYHw+OioAkLaqxAhb0sitCkGqCLPmvu7SVWSab1mAq3EswRnmiYdBzrQJSpbdBbnAGqG"
    "BcyCTTKtm0Kq+8qHwUO29dIfHR6tz7eE50DpD6/lq4OTjsSBuj9Mg8A46W7WOYHrvmAn56"
    "gpccyYTjO3ymPpvIpfSufFjsnakigdbBYcOQp9iTnKIZ0TQBrMIA113w+nGIY/SaCiPLge"
    "jnqCrFsGuke3U2XSE1Zda2Kuch4Vn0aZs0hzIIOgApLz3tMWYlgw32OTmum3PlA9DP/YUQ"
    "+ma9DHyFwGe3YJ29nwWpnO5OsbthLLpfsARyTPFNYicekyJT04TRli9RDh23D2WWA/he/j"
    "kcIJYpcsHD5i1G/2XWRzAh7BKsIvKtBjx0soDcEkDOvZ+pqGTWq2hv1Qw/LJs3Tm8TkWmD"
    "PBHGjPL8DR1URL5ABz7Dj4BTpu1v4Xgerllwk0AWebtXSQ0V0Ej9lNO7+FzhtK48iwhIuY"
    "ZZssyUpLAAILPms2NhspQDKe3Yg5uS8Td8pSX0xsOlO60o/Lf/9fqccGs7fi1JhatQ7QoH"
    "szY7zTCjjTW2ME8zQTKHsO3RzXDvBi6u8Y45l4YaCcIO9q/IkFebz5Ht3I0+m38WSgTpSp"
    "MusJYXyv0oMAknUCv+NulfC6Wxxdd9vYby9DhGzsB19tgz5tDcMmNZtp2IYYMlx2xpI1or"
    "1tRjmrwC8n1IkHhcXxTiIC3Wy8c7e6R+AVPfGhvQDY7gVA3dp/W/bPlFp8T63BcKXQUIhV"
    "6tRScZ1ayhRW24BlTwOWtli1F4YNJh+zKz2k1VpHbkzj1+fujphvA0dvJuZLMswCvMQONB"
    "boC1xmcuT8Ol5437B7/IpqeFTsgJdVDBd3Dbo8uijoX8T15WlfHijiW5WqqIkB+s2K6BV9"
    "RLNIbrUaynHk5AghpuL8YGWL9lugXduPylIBYGEP5R3UZZ8JREof833A1koK4QcCx1KNLw"
    "T24IOLrQOt88UFwQSYqg2WfEX1eGZ095RnLQfV6Z6q5/smleaDjOuUBeLNI0gD6RQfGm0R"
    "LyeOqHZxEWm/472FDZHOAGQQiTfKaDAcfeoJQRd2ezEcsDsLQ79H46/KZHCr9AT8L3Sojd"
    "e5uyg7cEInPCssBJy1dYC9TBfbOsCeGjZTBwhvAurVAlJabT0gwXIDNYFmftvTSdUFUm5S"
    "tzawzdxYho6hPYk52XHQ0inLj0HUp02Qd+wF7ZQkyDROcoMKUtWrnphKQy97tnFjxl6NGh"
    "CD7s0EuJV/k6EjEphXq/l7Oh4VRMiRSgrkLaILvNMNjXQE03DJw25iLaHIVp0ImEJ4B9fy"
    "P2mu/avxRToSYg+4yDue3/N4efsPCDJ3lA=="
)
