"use client";

import type {
  DriverSeasonPoints,
  SeasonRound,
} from "@/lib/api/driversTotalSeasonResult/driversTotalSeasonResult";
import {
  getCircuitName,
  getDriverName,
  getTeamColor,
} from "@/lib/utils/driverUtils";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";

function driverKey(driverNumber: number) {
  return String(driverNumber);
}

function driverLabel(driverNumber: number) {
  return getDriverName(driverNumber) || `#${driverNumber}`;
}

function circuitLabel(circuitName: string) {
  return getCircuitName(circuitName);
}

export default function SeasonPointsChart({
  rounds,
  drivers,
}: {
  rounds: SeasonRound[];
  drivers: DriverSeasonPoints[];
}) {
  const chartData = rounds.map((round, index) => {
    const row: Record<string, string | number | null> = {
      round: round.location,
    };
    for (const driver of drivers) {
      row[driverKey(driver.driverNumber)] = driver.points[index] ?? null;
    }
    return row;
  });
  const [selected, setSelected] = useState<number[]>(
    drivers.slice(0, 5).map((d) => d.driverNumber),
  );

  if (chartData.length === 0) {
    return (
      <p className="w-full max-w-4xl py-8 text-center text-sm text-muted">
        표시할 시즌 포인트가 없습니다.
      </p>
    );
  }

  // 각 라운드에서 포인트 상위 5명만
  const top22Drivers = drivers.slice(0, 22);

  return (
    <section className="mt-1 w-full max-w-4xl">
      <h2 className="mb-4 font-display text-lg font-semibold text-asphalt">
        시즌 누적 포인트
      </h2>
      <div className="h-[520px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid stroke="#DADBDD" vertical={false} />

            {/* 라운드 이름 circuitLabel 사용해서 표시 텍스트 컬러 흰색 #fff  */}
            <XAxis
              dataKey="round"
              tickFormatter={(value) => circuitLabel(value as string)}
              tick={{ fill: "#fff", fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: "#DADBDD" }}
              interval={2}
              // hide={true}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tick={{ fill: "#6B6F76", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #DADBDD",
                borderRadius: 0,
                fontSize: 12,
              }}
              // 라운드 이름 표시

              formatter={(value, name) => [
                value == null ? "-" : `${value}P`,
                driverLabel(Number(name)),
              ]}
            />
            {/* 클릭하면 차트에서 해당 드라이버 데이터만 표시 */}
            {/* 아래로 좀 내려서 표시 */}
            <Legend
              wrapperStyle={{ fontSize: 15, fontWeight: "bold", marginTop: 20 }}
              onClick={(entry) => {
                const n = Number(entry.dataKey);
                setSelected((prev) =>
                  prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n],
                );
              }}
              formatter={(value) => driverLabel(Number(value))}
            />

            {top22Drivers.map((driver) => (
              <Line
                key={driver.driverNumber}
                type="monotone"
                dataKey={driverKey(driver.driverNumber)}
                // 같은 팀 일 경우 한명의 드라이버는 실선으로 표시 나머지는 점선으로 표시
                stroke={getTeamColor(driver.driverNumber)}
                strokeWidth={2}
                dot={false}
                hide={!selected.includes(driver.driverNumber)}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
