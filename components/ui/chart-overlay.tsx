"use client"

import { X } from "lucide-react"
import React from "react"
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  CartesianGrid, ScatterChart, Scatter, ZAxis,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ComposedChart, FunnelChart, Funnel, Treemap, RadialBarChart, RadialBar
} from "recharts"
import type { ChartData } from "@/lib/utils/agent-router"

const COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#eab308", "#a855f7", "#06b6d4", "#f97316"]

const tooltipStyle = {
  backgroundColor: "#0f1117",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "8px",
  color: "white",
  fontSize: "12px",
}

interface ChartOverlayProps {
  chartData: ChartData
  onClose: () => void
}

export function ChartOverlay({ chartData, onClose }: ChartOverlayProps) {
  const { type, title, data, xKey = "name", yKeys } = chartData

  
  const valueKeys = yKeys && yKeys.length > 0
    ? yKeys
    : data[0] ? Object.keys(data[0]).filter(k => k !== xKey && k !== "name") : ["value"]

  const renderChart = () => {
    switch (type) {
      case "bar":
      case "grouped-bar":
        return (
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px", paddingTop: "20px" }} />
            {valueKeys.map((key, i) => (
              <Bar 
                key={key} 
                dataKey={key} 
                fill={COLORS[i % COLORS.length]} 
                radius={[6, 6, 0, 0]}
              >
                {i === 0 && <Cell fill={COLORS[0]} fillOpacity={0.9} style={{filter: 'drop-shadow(0px 4px 4px rgba(0,0,0,0.2))'}} />}
              </Bar>
            ))}
          </BarChart>
        )
      case "stacked-bar":
        return (
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Bar key={key} dataKey={key} stackId="a" fill={COLORS[i % COLORS.length]} />)}
          </BarChart>
        )
      case "vertical-bar":
        return (
          <BarChart layout="vertical" data={data} margin={{ top: 10, right: 20, left: 50, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis dataKey={xKey} type="category" tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[0, 4, 4, 0]} />)}
          </BarChart>
        )
      case "line":
        return (
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ fill: COLORS[i % COLORS.length], r: 3 }} />)}
          </LineChart>
        )
      case "dashed-line":
        return (
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} strokeDasharray="5 5" dot={{ fill: COLORS[i % COLORS.length], r: 3 }} />)}
          </LineChart>
        )
      case "step-line":
        return (
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Line key={key} type="step" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ fill: COLORS[i % COLORS.length], r: 3 }} />)}
          </LineChart>
        )
      case "area":
        return (
          <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <defs>
              {valueKeys.map((key, i) => (
                <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px", paddingTop: "20px" }} />
            {valueKeys.map((key, i) => (
              <Area 
                key={key} 
                type="monotone" 
                dataKey={key} 
                stroke={COLORS[i % COLORS.length]} 
                strokeWidth={3} 
                fill={`url(#grad-${key})`} 
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            ))}
          </AreaChart>
        )
      case "stacked-area":
      case "percent-area":
        return (
          <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Area key={key} type="monotone" stackId="1" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} fill={COLORS[i % COLORS.length]} fillOpacity={0.6} />)}
          </AreaChart>
        )
      case "pie":
        return (
          <PieChart>
            <Pie data={data} dataKey={valueKeys[0] || "value"} nameKey={xKey} cx="50%" cy="50%" outerRadius={120} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
          </PieChart>
        )
      case "donut":
        return (
          <PieChart>
            <Pie data={data} dataKey={valueKeys[0] || "value"} nameKey={xKey} cx="50%" cy="50%" innerRadius={70} outerRadius={120} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
          </PieChart>
        )
      case "half-donut":
        return (
          <PieChart>
            <Pie data={data} dataKey={valueKeys[0] || "value"} nameKey={xKey} cx="50%" cy="80%" startAngle={180} endAngle={0} innerRadius={80} outerRadius={130} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
          </PieChart>
        )
      case "radar":
      case "spider":
        return (
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 11 }} />
            <PolarRadiusAxis tick={{ fill: "#a1a1aa" }} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Radar key={key} name={key} dataKey={key} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.4} />)}
          </RadarChart>
        )
      case "scatter":
      case "bubble":
        return (
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" dataKey={xKey} name={xKey} tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey={valueKeys[0]} name={valueKeys[0]} tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <ZAxis dataKey="name" name="Name" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            <Scatter name="Data" data={data} fill={COLORS[0]} />
          </ScatterChart>
        )
      case "composed":
        return (
          <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => i === 0 
              ? <Bar key={key} dataKey={key} fill={COLORS[0]} radius={[4, 4, 0, 0]} /> 
              : <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} />
            )}
          </ComposedChart>
        )
      case "heatmap":
        return (
          <div className="h-full w-full overflow-y-auto pr-2">
            <div className="grid gap-2" style={{ gridTemplateColumns: `100px repeat(${valueKeys.length}, 1fr)` }}>
              <div className="text-xs font-semibold text-muted-foreground p-2 border-b border-border/50"></div>
              {valueKeys.map(k => (
                <div key={k} className="text-xs font-semibold text-muted-foreground text-center p-2 border-b border-border/50">{k}</div>
              ))}
              {data.map((row, i) => (
                <React.Fragment key={i}>
                  <div className="text-xs font-medium text-foreground p-2 flex items-center">{String(row[xKey])}</div>
                  {valueKeys.map(k => {
                    const val = Number(row[k]);
                    const colorClass = val >= 90 ? "bg-green-500/30 text-green-500" :
                                       val >= 80 ? "bg-primary/30 text-primary" :
                                       val >= 70 ? "bg-yellow-500/30 text-yellow-500" :
                                       "bg-red-500/30 text-red-500";
                    return (
                      <div key={k} className={`h-10 rounded flex items-center justify-center text-xs font-medium transition-all hover:scale-105 ${colorClass}`}>
                        {val}%
                      </div>
                    )
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )
      case "kpi":
        return (
          <div className="h-full w-full grid grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto">
            {data.slice(0, 9).map((row, i) => (
              <div key={i} className="rounded-xl border border-border/50 bg-secondary/20 p-6 flex flex-col justify-center items-center text-center">
                <p className="text-sm text-muted-foreground mb-2">{String(row[xKey])}</p>
                <p className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                  {String(row[valueKeys[0]])}
                </p>
              </div>
            ))}
          </div>
        )
      default:
        return (
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: "12px" }} />
            {valueKeys.map((key, i) => <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />)}
          </BarChart>
        )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="glass-card rounded-2xl border border-border/50 shadow-2xl w-full max-w-3xl p-6 animate-in zoom-in-95 relative overflow-hidden">
        {}
        <svg width="0" height="0" className="absolute">
          <defs>
            <pattern id="diag-stripe" patternUnits="userSpaceOnUse" width="8" height="8">
              <path d="M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2" stroke="white" strokeWidth="1" opacity="0.1" />
            </pattern>
            <pattern id="mesh" patternUnits="userSpaceOnUse" width="10" height="10">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" opacity="0.1"/>
            </pattern>
          </defs>
        </svg>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Academic Insight • Dynamic Generation</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors z-10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
