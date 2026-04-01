require('dotenv').config()
const express = require('express')
const cors = require('cors')
const designRoutes = require('./routes/designRoutes')

const app = express()


app.use(cors())
app.use(express.json())
app.use('/api/design', designRoutes)
app.get('/', (req, res) => {
  res.send('API Running')
})

app.listen(5000, () => {
  console.log('Server running on port 5000')
})
