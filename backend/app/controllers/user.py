from app.services.user_service import UserService

class UserController:

    @staticmethod
    async def register_user(user_data):
        return await UserService.create_user(
            email=user_data.email,
            password=user_data.password,
            full_name=user_data.full_name,
            phone_number=user_data.phone_number,
        )

    @staticmethod
    async def get_users(page, limit, sortBy, sortOrder, search, filterRole):
        return await UserService.get_all_users(
            page=page,
            limit=limit,
            sort_by=sortBy,
            sort_order=sortOrder,
            search=search,
            filter_role=filterRole,
        )

    @staticmethod
    async def get_user(user_id: int):
        return await UserService.get_user(user_id)

    @staticmethod
    async def update_user(user_id: int, body):
        return await UserService.update_user(user_id, body)

    @staticmethod
    async def delete_user(user_id: int):
        return await UserService.delete_user(user_id)
