const mongoose = require('mongoose')


exports.dbTesting = async ()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(`database is connected successfully`)
    } catch (error) {
        console.log( 'failed to connect the server', error.message)
    }
}

