import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.model.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser = asyncHandler(async (req, res) => {
    
    //get user details from frontend
    const {fullName, email,username,password}=req.body
    // console.log(res.body);   // print all data what ever you passed



    //validations
    if (
        [fullName,username,email,password].some((fields)=>

         fields?.trim()==="" )
    ) {
        throw new ApiError(400, "all fields are required")
    }

    // check user already exists or not 

    const existeUser = User.findOne({
            $or: [{username},{email}]
        })

        if(existeUser){
            throw new ApiError(409,"User with email or username already exists")
        }


        //check for image , check for avatar
       const avatarLocalPath =  req.files?.avatar[0].path;
       const coverImageLocalPath = req.files?.coverImage[0].path;

      if (!avatarLocalPath) {
        throw new ApiError(400,"Avatar file is required")
      }


      //upload them to cloudinary ,avatar
       const avatar = await uploadOnCloudinary(avatarLocalPath)
       const coverImage = await uploadOnCloudinary(coverImageLocalPath)

       if(!avatar){
        throw new ApiError(400,"avatar file is required");
       }
    
      // create user object - create entry in db 
      const user = await User.create({
        fullName,
        avatar:avatar.url,
        coverImage:coverImage?.url || "",
        email,
        password,
        username:username.toLowerCase()

       })



      const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
       )

       if(!createdUser){
        throw new ApiError(500,"something went wrong while registring the user")
       }


       return res.status(201).json(
        new ApiResponse(200,createdUser,"User registred successfully")
       )

});

export { registerUser };