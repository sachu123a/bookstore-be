
const bookModal = require("../models/bookModal");

const stripe = require('stripe')(process.env.stripeSecret)

exports.addBook = async (req, res) => {
  try {
    let {
      title,
      author,
      noOfPages,
      price,
      discountedPrice,
      abstract,
      publisher,
      language,
      ISBN,
      category,
    } = req.body;

    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

    let uploadedImages = [];

    req.files.forEach((eachFile) => {
      uploadedImages.push(eachFile.filename);
    });

    // Get the first uploaded image
    let imageUrl = uploadedImages[0];

    let sellerMail = req.userEmail;

    let newBook = new bookModal({
      title,
      author,
      noOfPages,
      imageUrl,
      price,
      discountedPrice,
      abstract,
      publisher,
      language,
      ISBN,
      category,
      uploadedImages,
      sellerMail,
    });

    await newBook.save();

    res.status(201).json({
      message: "book successfully saved",
      newBook,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "something went wrong in the server",
    });
  }
};

exports.getAllBooks = async (req, res) => {
  try {
    let userMail = req.userEmail

    let {search}=req.query

    let query={
      sellerMail:{$ne:userMail},
      title:{
        $regex:search,
        $options:'i'
      }
    }



    let allBooks = await bookModal.find(query)

    res.status(200).json(allBooks);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "something went wrong in the server",
    });
  }
};

exports.getSingleBook = async(req,res)=>{
  try {
    let {id}=req.params
    let bookData = await bookModal.findById(id)
    res.status(200).json(bookData)
    
  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: "something went wrong in the server",
    });
  }
}

exports.getLimitedBooks=async(req,res)=>{
  try {
    let books = await bookModal.find().limit(3)
    res.status(200).json(books)
  } catch (error) {
    console.log(error)
     res.status(500).json({
      message: "something went wrong in the server",
    });
  }
}
exports.buyBook = async (req, res) => {
  try {
    let { id } = req.params;
    let buyerMail = req.userMail;
    let bookData = await bookModal.findById(id)
        let amount = bookData.discountedPrice > 0
      ? bookData.discountedPrice
      : bookData.price;
      let session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: bookData.title,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],

      mode: "payment",

      success_url: "http://localhost:5173/payment-success",

      cancel_url: "http://localhost:5173/payment-cancel",

      metadata: {
        bookId: id,
        buyerMail: buyerMail,
      },
    });



    let updatedBook = await bookModal.findByIdAndUpdate(id, { buyerMail });
    res.status(200).json({updatedBook,session});
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Something wentwrong in the server" });
  }
};
exports.getUserBoughtBooks = async(req,res)=>{
  try {

    let buyerMail = req.userMail
    let books = await bookModal.find({buyerMail})
    res.status(200).json(books)
    
  } catch (error) {
    console.log(error)
    res.status(500).json({message:'Something went wrong in the server'})
  }
}

exports.getBookStatus = async(req,res)=>{
  try {

    let sellerMail = req.userMail
    let books = await bookModal.find({sellerMail})
    res.status(200).json(books)
    
  } catch (error) {
    console.log(error)
    res.status(500).json({message:'Something went wrong in the server'})
  }
}

exports.deleteBook = async(req,res)=>{
  try {
    
    let {id} = req.params
    let deletedBook = await bookModal.findByIdAndDelete(id)
    res.status(200).json({message:'Successfully deleted'})

  } catch (error) {
     console.log(error)
    res.status(500).json({message:'Something went wrong in the server'})
  }
}
exports.getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find().select("-password");

    return res.status(200).json(users);
  } catch (error) {
    console.log("Get All Users Error:", error);

    return res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};
exports.getAllPurchasedBooks = async (req, res) => {
  try {
    const purchasedBooks = await bookModal.find({
      purchased: true
    });

    res.status(200).json(purchasedBooks);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching purchased books",
      error: error.message
    });
  }
};