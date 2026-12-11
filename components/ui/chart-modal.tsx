"use client"

import { Modal } from "@/components/ui/modal"
import React from "react"
import {
  ResponsiveContainer,
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, ScatterChart, Scatter, ZAxis,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ComposedChart, FunnelChart, Funnel, Treemap, RadialBarChart, RadialBar
} from "recharts"

const tooltipStyle = {
  backgroundColor: "oklch(0.12 0.015 260)",
  border: "1px solid oklch(0.25 0.03 260)",
  borderRadius: "8px",
  color: "white",
}

const COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#eab308", "#a855f7", "#06b6d4", "#f97316", "#ec4899"]

interface ChartModalProps {
  open: boolean
  onClose: () => void
  title: string
  chartType: string
  data: { label: string; value: number; [key: string]: unknown }[]
  xKey?: string
  yKey?: string
  lines?: { key: string; color: string; label: string }[]
}

export function ChartModal({ open, onClose, title, chartType, data, xKey = "label", yKey = "value", lines }: ChartModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="lg">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          {(() => {
            const tk = chartType;
            const valueKeys = data[0] ? Object.keys(data[0]).filter(k => k !== xKey && k !== "label") : [yKey];
            const renderData = data;
            
            switch (tk) {
              case "bar":
              case "grouped-bar":
                return (
                  <BarChart data={renderData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {valueKeys.map((key, i) => <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[6, 6, 0, 0]} />)}
                  </BarChart>
                )
              case "stacked-bar":
                return (
                  <BarChart data={renderData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {valueKeys.map((key, i) => <Bar key={key} dataKey={key} stackId="a" fill={COLORS[i % COLORS.length]} />)}
                  </BarChart>
                )
              case "vertical-bar":
                return (
                  <BarChart layout="vertical" data={renderData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis type="number" tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis dataKey={xKey} type="category" tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {valueKeys.map((key, i) => <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[0, 6, 6, 0]} />)}
                  </BarChart>
                )
              case "line":
              case "dashed-line":
              case "step-line":
                return (
                  <LineChart data={renderData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {lines ? lines.map((l, i) => (
                      <Line key={l.key} type={tk === "step-line" ? "step" : "monotone"} dataKey={l.key} stroke={l.color} strokeWidth={2} strokeDasharray={tk === "dashed-line" ? "5 5" : ""} name={l.label} dot={{ fill: l.color }} />
                    )) : valueKeys.map((key, i) => (
                      <Line key={key} type={tk === "step-line" ? "step" : "monotone"} dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} strokeDasharray={tk === "dashed-line" ? "5 5" : ""} dot={{ fill: COLORS[i % COLORS.length] }} />
                    ))}
                  </LineChart>
                )
              case "area":
              case "stacked-area":
              case "percent-area":
                return (
                  <AreaChart data={renderData}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.6} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {valueKeys.map((key, i) => <Area key={key} stackId={tk.includes("stacked") || tk.includes("percent") ? "1" : undefined} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} fill={COLORS[i % COLORS.length] || "url(#areaGrad)"} fillOpacity={0.4} />)}
                  </AreaChart>
                )
              case "pie":
              case "donut":
              case "half-donut":
                return (
                  <PieChart>
                    <Pie data={renderData} dataKey={yKey} nameKey={xKey} cx="50%" cy={tk === "half-donut" ? "80%" : "50%"} startAngle={tk === "half-donut" ? 180 : 0} endAngle={0} innerRadius={tk.includes("donut") ? 80 : 0} outerRadius={120} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                      {renderData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                  </PieChart>
                )
              case "radar":
              case "spider":
                return (
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={renderData}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                    <PolarRadiusAxis tick={{ fill: "#a1a1aa" }} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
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
                    <ZAxis dataKey="label" name="Label" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={tooltipStyle} />
                    <Legend />
                    <Scatter name="Data" data={renderData} fill={COLORS[0]} />
                  </ScatterChart>
                )
              case "composed":
                return (
                  <ComposedChart data={renderData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {valueKeys.map((key, i) => i === 0 
                      ? <Bar key={key} dataKey={key} fill={COLORS[0]} radius={[6, 6, 0, 0]} /> 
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
                      {renderData.map((row, i) => (
                        <React.Fragment key={i}>
                          <div className="text-xs font-medium text-foreground p-2 flex items-center">{String(row[xKey])}</div>
                          {valueKeys.map(k => {
                            const val = Number(row[k]);
                            const colorClass = val >= 90 ? "bg-green-500/30 text-green-500" :
                                               val >= 80 ? "bg-primary/30 text-primary" :
                                               val >= 70 ? "bg-yellow-500/30 text-yellow-500" :
                                               "bg-red-500/30 text-red-500";
                            return (
                              <div key={k} className={`h-10 rounded flex items-center justify-center text-xs font-medium transition-all ${colorClass}`}>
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
                    {renderData.slice(0, 9).map((row, i) => (
                      <div key={i} className="rounded-xl border border-border/50 bg-secondary/20 p-6 flex flex-col justify-center items-center text-center">
                        <p className="text-sm text-muted-foreground mb-2">{String(row[xKey])}</p>
                        <p className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                          {String(row[valueKeys[0]] || row[yKey])}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              default:
                return (
                  <BarChart data={renderData}>
                    <XAxis dataKey={xKey} tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    {valueKeys.map((key, i) => <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[6, 6, 0, 0]} />)}
                  </BarChart>
                )
            }
          })()}
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4">
        {data.slice(0, 3).map((d, i) => (
          <div key={i} className="rounded-lg border border-border/50 bg-secondary/20 p-3">
            <p className="text-xs text-muted-foreground">{String(d[xKey])}</p>
            <p className="text-lg font-semibold text-foreground">{String(d[yKey])}</p>
          </div>
        ))}
      </div>
    </Modal>
  )
}
