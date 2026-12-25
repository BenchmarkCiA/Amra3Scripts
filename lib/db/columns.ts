import { customType, numeric } from "drizzle-orm/pg-core"

/** timestamptz exchanged as ISO strings, so rows serialize the same way to JSON and to client components. */
export const timestamptz = customType<{ data: string; driverData: string }>({
  dataType: () => "timestamp with time zone",
  fromDriver: (value) => new Date(value).toISOString(),
})

/** DECIMAL(10,2) as a JS number (pg returns decimals as strings). */
export const money = () => numeric({ precision: 10, scale: 2, mode: "number" })
