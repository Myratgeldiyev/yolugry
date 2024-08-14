import { Parameter } from "./components/parameter";

export default function ParameterPage() {
  return (
    <>
      <h1 className="text-[30px] font-semibold bg-white w-full py-3 px-2">
        Профиль
      </h1>
      <div className="w-full flex flex-col px-3 mt-5">
        <Parameter />
      </div>
    </>
  );
}
