const StatCard = ({
    title,
    value,
    icon: Icon,
    color = "blue"
}) => {

    const colors = {

        blue: "bg-blue-100 text-blue-600",

        green: "bg-green-100 text-green-600",

        red: "bg-red-100 text-red-600",

        purple: "bg-purple-100 text-purple-600",

        orange: "bg-orange-100 text-orange-600"

    };


    return (

        <div className="bg-white rounded-xl p-5 shadow-sm">

            <div className="flex justify-between items-center">

                <div>

                    <p className="text-sm text-slate-500">

                        {title}

                    </p>

                    <h2 className="text-2xl font-bold mt-2">

                        {value}

                    </h2>

                </div>

                <div className={`p-3 rounded-xl ${colors[color]}`}>

                    <Icon size={26} />

                </div>

            </div>

        </div>

    );

};


export default StatCard;