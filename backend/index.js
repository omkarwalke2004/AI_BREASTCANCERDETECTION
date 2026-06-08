const express = require("express");
const app = express();
const bodyParser = require('body-parser'); 
const cors = require('cors')
const path = require('path');
const Authrouter = require('./Routes/AuthRouter')
require('dotenv').config();
require('./models/db')

const PORT = process.env.PORT || 8080;



app.use(bodyParser.json());
app.use(cors());

app.use('/auth',Authrouter)

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.listen(PORT,()=>{
    console.log(`server is running at ${PORT}`);
    
})