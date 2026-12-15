const UsageProgressBar = ({

    title,
    used = 0,
    limit = 0

}) => {

    const percentage = limit > 0

        ? Math.round((used / limit) * 100)

        : 100;


    const remaining = Math.max(0, limit - used);


    const progressColor = percentage >= 90

        ? "bg-red-500"

        : percentage >= 70

            ? "bg-orange-500"

            : "bg-blue-600";


    return (

        <div className="bg-white border
        border-slate-200 rounded-xl p-5">

            <div className="flex justify-between
            items-center mb-3">

                <h3 className="font-semibold text-slate-700">

                    {title}

                </h3>

                <span className="text-sm font-medium">

                    {limit === 0
                        ? "Blocked"
                        : `${percentage}%`
                    }

                </span>

            </div>


            <div className="w-full bg-slate-200
            rounded-full h-3 overflow-hidden">

                <div

                    className={`h-full rounded-full
                    transition-all ${progressColor}`}

                    style={{
                        width: `${Math.min(percentage, 100)}%`
                    }}

                />

            </div>


            <div className="flex justify-between
            text-sm text-slate-500 mt-3">

                <span>

                    Used: {used.toLocaleString()}

                </span>

                <span>

                    Limit: {limit.toLocaleString()}

                </span>

            </div>


            <p className="text-sm text-green-600 mt-2">

                Remaining: {remaining.toLocaleString()}

            </p>

        </div>

    );

};

export default UsageProgressBar;