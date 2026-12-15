import {

    ResponsiveContainer,

    PieChart,

    Pie,

    Cell,

    Tooltip,

    Legend

} from "recharts";


const DocumentChart = ({ data }) => {

    const colors = {

        Completed: "#16a34a",

        Failed: "#dc2626",

        Queued: "#eab308",

        Uploaded: "#64748b",

        "Extracting Text": "#2563eb",

        Chunking: "#9333ea",

        "Generating Embeddings": "#4f46e5",

        Indexing: "#ea580c"

    };


    return (

        <div className="bg-white p-5 rounded-xl shadow-sm">

            <h2 className="text-lg font-semibold mb-5">

                Document Processing Status

            </h2>


            {data.length === 0 ? (

                <p className="text-center text-slate-500 p-10">

                    No document data available

                </p>

            ) : (

                <ResponsiveContainer width="100%" height={300}>

                    <PieChart>

                        <Pie
                            data={data}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={3}
                        >

                            {data.map(item => (

                                <Cell
                                    key={item.status}
                                    fill={
                                        colors[item.status] ||
                                        "#94a3b8"
                                    }
                                />

                            ))}

                        </Pie>

                        <Tooltip />

                        <Legend />

                    </PieChart>

                </ResponsiveContainer>

            )}

        </div>

    );

};


export default DocumentChart;