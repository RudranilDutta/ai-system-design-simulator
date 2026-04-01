import React from "react"
import ReactFlow from "reactflow"
import "reactflow/dist/style.css"

const getPosition = (name, index) => {
  const n = name.toLowerCase()

  if (n.includes("frontend") || n.includes("client"))
    return { x: 0, y: 100 }

  if (n.includes("api") || n.includes("gateway"))
    return { x: 250, y: 100 }

  if (n.includes("service"))
    return { x: 500, y: index * 120 }

  if (n.includes("database") || n.includes("store"))
    return { x: 750, y: 100 }

  if (n.includes("cache"))
    return { x: 750, y: 250 }

  return { x: index * 200, y: 200 }
}

const Diagram = ({ components, onNodeClick }) => {
  if (!components) return null

  const nodes = components.map((comp, i) => ({
    id: String(i),
    data: { label: comp.name },
    position: getPosition(comp.name, i),
    style: {
      background: "#1f2937",
      color: "white",
      border: "1px solid #374151",
      padding: 10,
      borderRadius: 10,
      cursor: "pointer",
    },
  }))

  const edges = components.slice(1).map((_, i) => ({
    id: `e${i}-${i + 1}`,
    source: String(i),
    target: String(i + 1),
    animated: true,
    style: { stroke: "#6366f1" },
  }))

  return (
    <div style={{ height: 400, background: "#111", borderRadius: 10 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        onNodeClick={(e, node) => {
          if (onNodeClick) {
            onNodeClick(node.id)
          }
        }}
      />
    </div>
  )
}

export default Diagram