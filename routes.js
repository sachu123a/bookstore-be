
const express = require("express")
const { register, loginUser, googleLogin } = require('./controllers/authController')
const JWTMiddleware = require("./Middlewares/JWTMiddleware")
const multerConfig = require("./Middlewares/multerMiddleware.js")
const {
  updateProfile,
  deleteUser,
  getAllUsers,
} = require("./controllers/userController");

const {
  addBook,
  getAllBooks,
  getSingleBook,
  getLimitedBooks,
  buyBook,
  getUserBoughtBooks,
  getBookStatus,
  deleteBook,
  getAllPurchasedBooks,
} = require("./controllers/bookController");

const routes = new express.Router()
const JWTAdminMiddleware = require("./Middlewares/JWTAdminMiddleware");
routes.post('/register', register)
routes.post('/login',loginUser)
routes.post('/googleLogin',googleLogin)
routes.get('/getLimitedBooks',JWTMiddleware,getSingleBook)
routes.patch('/updateProfile',JWTMiddleware,multerConfig.single('profilePic'),updateProfile)
routes.post('/addBook',JWTMiddleware,multerConfig.array('uploadedImages'),addBook)
routes.get('/getAllBooks',JWTMiddleware,getAllBooks)
routes.get('/:id/getBook',JWTMiddleware,getSingleBook)
routes.patch('/:id/buyBook', JWTMiddleware, buyBook);
routes.get('/getUserBoughtBooks',JWTMiddleware,getUserBoughtBooks)

routes.get('/getBookStatus',JWTMiddleware,getBookStatus)

routes.delete('/:id/deleteBook',JWTMiddleware,deleteBook)
routes.get('/getAllUsers',JWTAdminMiddleware,getAllUsers)
routes.delete('/:id/deleteUser',JWTAdminMiddleware,deleteUser)
routes.get("/purchased-books", JWTAdminMiddleware, getAllPurchasedBooks);
module.exports = routes
