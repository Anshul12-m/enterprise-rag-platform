import {

    ResponsiveContainer,

    BarChart,

    Bar,

    XAxis,

    YAxis,

    CartesianGrid,

    Tooltip

} from "recharts";


const KnowledgeBaseChart = ({ data }) => {

    return (

        <div className="bg-white p-5 rounded-xl shadow-sm">

            <h2 className="text-lg font-semibold mb-5">

                Most Used Knowledge Bases

            </h2>


            {data.length === 0 ? (

                <p className="text-center text-slate-500 p-10">

                    No knowledge base usage available

                </p>

            ) : (

                <ResponsiveContainer width="100%" height={300}>

                    <BarChart
                        data={data}
                        layout="vertical"
                    >

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                            type="number"
                            allowDecimals={false}
                        />

                        <YAxis
                            type="category"
                            dataKey="name"
                            width={130}
                        />

                        <Tooltip />

                        <Bar
                            dataKey="queries"
                            name="Queries"
                            fill="#2563eb"
                            radius={[0, 5, 5, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            )}

        </div>

    );

};


export default KnowledgeBaseChart;