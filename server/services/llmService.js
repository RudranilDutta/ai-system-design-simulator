const axios = require('axios')

// 🔥 Remove markdown + extract JSON
const extractJSON = (text) => {
  try {
    text = text.replace(/```json/g, '').replace(/```/g, '')

    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')

    if (start !== -1 && end !== -1) {
      return text.substring(start, end + 1)
    }

    return null
  } catch {
    return null
  }
}

// 🔥 Smart defaults
const smartFill = (name = "") => {
  const n = name.toLowerCase()

  if (n.includes("database") || n.includes("store")) {
    return {
      type: "NoSQL/SQL Database (MongoDB/PostgreSQL)",
      scale: "Sharding + replication",
      capacity: "Millions of records"
    }
  }

  if (n.includes("queue") || n.includes("kafka")) {
    return {
      type: "Message Broker (Kafka/RabbitMQ)",
      scale: "Partition-based scaling",
      capacity: "Millions of messages/sec"
    }
  }

  if (n.includes("client") || n.includes("frontend") || n.includes("ui")) {
    return {
      type: "Client App (React + CDN)",
      scale: "CDN-based scaling",
      capacity: "Thousands of concurrent users"
    }
  }

  if (n.includes("websocket")) {
    return {
      type: "WebSocket Server",
      scale: "Connection-based scaling",
      capacity: "Millions of concurrent connections"
    }
  }

  if (n.includes("auth") || n.includes("security")) {
    return {
      type: "Authentication Service (JWT/OAuth)",
      scale: "Stateless scaling",
      capacity: "High throughput"
    }
  }

  if (n.includes("backend") || n.includes("server") || n.includes("api")) {
    return {
      type: "REST API / Backend Service",
      scale: "Horizontal scaling (Docker/K8s)",
      capacity: "Thousands req/sec"
    }
  }

  return {
    type: "Distributed Service",
    scale: "Horizontal scaling",
    capacity: "Moderate load"
  }
}

// 🔥 Strict cleaner (FORCES override)
const normalize = (val) => {
  if (!val) return null

  if (typeof val === "string") {
    const v = val.toLowerCase().trim()

    if (
      v.includes("not") ||
      v === "n/a" ||
      v === "unknown" ||
      v === ""
    ) {
      return null
    }

    return val
  }

  if (typeof val === "object") {
    return Object.entries(val)
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ")
  }

  return String(val)
}

// 🔥 FINAL CLEANER (FORCE EVERYTHING VALID)
const cleanData = (data) => {
  if (!data || typeof data !== "object") return data

  data.components = (data.components || []).map((comp) => {
    const smart = smartFill(comp.name)

    let type = normalize(comp.type)
    let scale = normalize(comp.scale)
    let capacity = normalize(comp.capacity)

    return {
      name: comp.name || "Unknown Component",
      description: comp.description || "No description",

      type: type || smart.type,
      scale: scale || smart.scale,
      capacity: capacity || smart.capacity
    }
  })

  data.bottlenecks = (data.bottlenecks || []).map((b) => {
    let desc = normalize(b.description)
    let sol = normalize(b.solution)

    return {
      component: normalize(b.component) || "System",
      description: desc || "Performance issue under load",
      solution:
        sol ||
        "Use caching (Redis), load balancing, and horizontal scaling"
    }
  })

  let arch = normalize(data.architecture)
  let scaling = normalize(data.scaling)

  data.architecture =
    arch || "Microservices architecture with distributed services"

  data.scaling =
    scaling || "Auto scaling + load balancing + caching"

  return data
}

// 🔥 MAIN FUNCTION
const generateDesign = async (prompt) => {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `
Return ONLY valid JSON.
No markdown.
No explanation.
Do not use "Not available".
`
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )

    let raw = response.data.choices[0].message.content

    const jsonText = extractJSON(raw)

    let parsed

    try {
      parsed = JSON.parse(jsonText)
    } catch {
      return JSON.stringify({
        components: [],
        architecture: "Invalid AI response",
        scaling: "",
        bottlenecks: []
      })
    }

    const cleaned = cleanData(parsed)

    return JSON.stringify(cleaned)

  } catch (error) {
    console.error(error.response?.data || error.message)

    return JSON.stringify({
      components: [],
      architecture: "Error generating design",
      scaling: "",
      bottlenecks: []
    })
  }
}

module.exports = { generateDesign }