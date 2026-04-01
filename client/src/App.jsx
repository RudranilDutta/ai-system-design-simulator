import { useState } from "react"
import { Cpu, Layers, TrendingUp, AlertTriangle } from "lucide-react"
import Diagram from "./Diagram"

function App() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState("components")
  const [activeComponent, setActiveComponent] = useState(null)

  const sections = [
    { key: "components", icon: <Cpu size={18} /> },
    { key: "architecture", icon: <Layers size={18} /> },
    { key: "scaling", icon: <TrendingUp size={18} /> },
    { key: "bottlenecks", icon: <AlertTriangle size={18} /> },
  ]

  const safeParse = (text) => {
    try {
      if (!text) return null
      text = text.replace(/```json/g, "").replace(/```/g, "")
      const start = text.indexOf("{")
      const end = text.lastIndexOf("}")
      if (start === -1 || end === -1) return null
      return JSON.parse(text.substring(start, end + 1))
    } catch {
      return null
    }
  }

  const fetchDesign = async (retry = 0) => {
    try {
      const res = await fetch("http://localhost:5000/api/design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: input }),
      })

      const data = await res.json()
      const parsed = safeParse(data.result)

      if (!parsed && retry < 2) return fetchDesign(retry + 1)
      return parsed
    } catch {
      return null
    }
  }

  const generateDesign = async () => {
    if (!input.trim()) return
    setLoading(true)
    setOutput(null)
    setActiveComponent(null)
    const result = await fetchDesign()
    setOutput(result)
    setLoading(false)
  }

  const renderValue = (val) => {
    if (!val) return ""
    if (Array.isArray(val)) return val.map(renderValue).join(" | ")
    if (typeof val === "object") {
      return Object.entries(val)
        .map(([k, v]) => `${k}: ${renderValue(v)}`)
        .join(" | ")
    }
    return val
  }

  const renderStructured = (val) => {
    if (!val) return []

    if (typeof val === "string") {
      return val.split("|").map((item) => {
        const [key, ...rest] = item.split(":")
        return {
          title: key?.trim(),
          desc: rest.join(":").trim(),
        }
      })
    }

    if (typeof val === "object") {
      return Object.entries(val).map(([k, v]) => ({
        title: k,
        desc: renderValue(v),
      }))
    }

    return []
  }

  return (
    <div className="min-h-screen bg-black text-white flex overflow-hidden">

      {/* BACKGROUND */}
      <div className="absolute w-[500px] h-[500px] bg-purple-600 blur-[200px] opacity-20 top-[-100px] left-[-100px]" />
      <div className="absolute w-[400px] h-[400px] bg-blue-600 blur-[200px] opacity-20 bottom-[-100px] right-[-100px]" />

      {/* SIDEBAR */}
      <div className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6 z-10">
        <h2 className="text-2xl font-bold mb-8 text-blue-400">System AI</h2>

        {sections.map((s) => (
          <div
            key={s.key}
            onClick={() => setSelected(s.key)}
            className={`flex items-center gap-3 p-3 mb-3 rounded-lg cursor-pointer transition-all ${
              selected === s.key
                ? "bg-gradient-to-r from-blue-500 to-purple-600"
                : "hover:bg-white/10 hover:scale-105"
            }`}
          >
            {s.icon}
            {s.key.toUpperCase()}
          </div>
        ))}
      </div>

      {/* MAIN */}
      <div className="flex-1 p-8 relative z-10">

        <h1 className="text-5xl font-bold text-center mb-10 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          AI System Design Simulator
        </h1>

        {/* INPUT */}
        <div className="max-w-2xl mx-auto mb-10 bg-white/5 p-6 rounded-2xl border border-white/10">

          <input
            className="w-full p-3 bg-black/50 rounded-lg mb-4 border border-gray-700"
            placeholder="Design a scalable system..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            onClick={generateDesign}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-lg"
          >
            {loading ? "⚡ Generating..." : "Generate Design"}
          </button>
        </div>

        {!output && !loading && (
          <div className="text-center text-gray-400 mt-10">
            🚀 Enter a system to visualize architecture
          </div>
        )}

        {output && (
          <>
            {/* DIAGRAM */}
            <div className="mb-8 bg-white/5 p-5 rounded-2xl border border-white/10">
              <h2 className="text-xl mb-3 text-blue-400">Architecture</h2>
              <Diagram
                components={output.components}
                onNodeClick={(id) => {
                  setSelected("components")
                  setActiveComponent(Number(id))
                }}
              />
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/10">

              {/* COMPONENTS */}
              {selected === "components" &&
                output.components.map((c, i) => (
                  <div
                    key={i}
                    className={`mb-4 p-4 rounded-xl border transition-all ${
                      activeComponent === i
                        ? "bg-blue-600/30 border-blue-400 scale-[1.03]"
                        : "bg-black/40 border-gray-700"
                    }`}
                  >
                    <h3>{c.name}</h3>
                    <p>{c.description}</p>
                  </div>
                ))}

              {/* ARCHITECTURE */}
              {selected === "architecture" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {renderStructured(output.architecture).map((item, i) => (
                    <div key={i} className="p-4 bg-black/40 rounded-xl border">
                      <h3 className="font-semibold capitalize">{item.title}</h3>
                      <p className="text-gray-300">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* SCALING */}
              {selected === "scaling" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {renderStructured(output.scaling).map((item, i) => (
                    <div key={i} className="p-4 bg-black/40 rounded-xl border">
                      <h3 className="font-semibold capitalize">{item.title}</h3>
                      <p className="text-gray-300">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* BOTTLENECKS */}
              {selected === "bottlenecks" &&
                (output.bottlenecks || []).map((b, i) => {
                  const desc = renderValue(b.description)
                  const fix = renderValue(b.solution)

                  if (!desc && !fix) return null

                  return (
                    <div key={i} className="mb-4 p-4 bg-black/40 rounded-xl border">
                      <h3>{renderValue(b.component) || "System"}</h3>
                      {desc && <p>{desc}</p>}
                      <p className="text-green-400 mt-2">
                        Fix:{" "}
                        {fix ||
                          "Use caching, load balancing, horizontal scaling, and queue-based processing"}
                      </p>
                    </div>
                  )
                })}

            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App