import { LoaderCircle } from "lucide-react";

const Loader = () => {

    return (

        <div className="flex min-h-screen items-center justify-center">

            <LoaderCircle
                size={40}
                className="animate-spin text-blue-600"
            />

        </div>

    );

};

export default Loader;