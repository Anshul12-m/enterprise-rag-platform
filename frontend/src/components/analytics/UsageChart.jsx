import {

    ResponsiveContainer,

    LineChart,

    Line,

    XAxis,

    YAxis,

    CartesianGrid,

    Tooltip,

    Legend

} from "recharts";


const UsageChart = ({ data, period, onPeriodChange }) => {

    return (

        <div className="bg-white p-5 rounded-xl shadow-sm">

            <div className="flex justify-between items-center mb-6">

                <h2 className="text-lg font-semibold">

                    AI Query Usage

                </h2>

                <select
                    value={period}
                    onChange={event =>
                        onPeriodChange(event.target.value)
                    }
                    className="border border-slate-300 rounded-lg p-2"
                >

                    <option value="daily">

                        Last 30 Days

                    </option>

                    <option value="monthly">

                        Last 12 Months

                    </option>

                </select>

            </div>


            <ResponsiveContainer width="100%" height={300}>

                <LineChart data={data}>

                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="date" />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Legend />

                    <Line
                        type="monotone"
                        dataKey="queries"
                        name="AI Queries"
                        stroke="#2563eb"
                        strokeWidth={3}
                    />

                </LineChart>

            </ResponsiveContainer>

        </div>

    );

};


export default UsageChart;