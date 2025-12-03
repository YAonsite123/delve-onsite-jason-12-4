"use client"
import { useRouter } from "next/navigation";
import { TbTableOptions } from "react-icons/tb";

type RowProps = {
  name: string;
  id: number;
  modified_datetime: string;
  type?: "owner" | "viewer";
};
const Row: React.FC<RowProps> = ({
  name,
  id,
  modified_datetime,
  type = "owner",
}) => {
    const router = useRouter();
    const redirect = () => {
        router.push(`/view/room/${id}`);
    }
  // the entire container should be clickable and lead to dynamic route s.t. /view/room/[id]
  return (
    <main onClick={redirect} 
    className="min-w-[90%] h-[20%] bg-gray-100 rounded-sm flex flex-row justify-between text-black p-4 hover:cursor-pointer hover:bg-gray-200">
      <div className="flex flex-col justify-between">
        <h1 className="font-medium">{name}</h1>
        <span className="uppercase text-xs opacity-40">
            {type === "owner" ? "Last modified" : "Last viewed"} · 12:07PM
        </span>
      </div>
      <div className="flex flex-col justify-between pt-6">
        {/* on hover, show all available options */}
        <button className="TODO: FLESHOUT"><TbTableOptions className="w-4 h-4 opacity-60 hover:cursor-help" /></button>
      </div>
    </main>
  );
};
export { Row };
