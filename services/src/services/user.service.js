import bcrypt from "bcrypt";
import userRepository from "../repositories/user.repository.js";    

class UserService {

    async registerUser(userData) {
        const { first_name, last_name, email, phone_number, password} = userData;

        const existingUser = await userRepository.findUserByEmail(email);

        if(existingUser) {
            throw new Error("User with this email already exists.");
    
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await userRepository.createUser({
            first_name,
            last_name,
            email,
            phone_number,
            password: hashedPassword
        });

        const user = newUser.toJSON();
        delete user.password;

        return user;
    }
     
}

export default new UserService();