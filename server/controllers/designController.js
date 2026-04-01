const { generateDesign } = require('../services/llmService')

const getDesign = async (req, res) => {
  const { query } = req.body

  const result = await generateDesign(query)

  res.json({ result })
}

module.exports = { getDesign }