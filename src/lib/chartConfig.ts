import { type ChartConfig } from "@/components/ui/chart"

export const chartConfig = {
  desktop: {
    label: "Certificate Issued",
    color: "#2563eb",
  },
  mobile: {
    label: "Total Accumulated",
    color: "#60a5fa",
  },
} satisfies ChartConfig


export const pieChartConfig = {
  visitors: {
    label: "Visitors",
  },
  chrome: {
    label: "Chrome",
    color: "hsl(var(--chart-1))",
  },
  safari: {
    label: "Safari",
    color: "hsl(var(--chart-2))",
  },
  firefox: {
    label: "Firefox",
    color: "hsl(var(--chart-3))",
  },
  edge: {
    label: "Edge",
    color: "hsl(var(--chart-4))",
  },
  other: {
    label: "Other",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig


export const WeekConfig = {
    morning: {
      label: "Morning",
      color: "hsl(var(--chart-1))",
    },
    afternoon: {
      label: "Afternoon",
      color: "hsl(var(--chart-2))",
    },
    night: {
      label: "Night",
      color: "hsl(var(--chart-3))",
    },
  } satisfies ChartConfig
