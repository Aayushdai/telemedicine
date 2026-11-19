import userService from "../services/user.service.js";

class UserController {
    async getProfile(req,res,next){
        try{
            const userId = req.user.id;

            const profile = await userService.getProfile(userId);

            return res.status(200).json({
                message: "Profile retrieved successfully",
                ...profile
            });
            }catch(error){
                next(error);
            }

        }
    }
    export default new UserController();