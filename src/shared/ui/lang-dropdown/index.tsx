interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const LangDropDown = ({ isOpen, setIsOpen }: P) => {
  return (
    <div className="flex flex-col  relative ">
      <p
        className="w-full px-2 py-1 text-white  rounded-xl transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        EN
      </p>

      {isOpen && (
        <div className=" bg-white absolute top-[60px] rounded-lg shadow-md left-0 flex flex-col ">
          <p
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            EN
          </p>
          <p
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            TM
          </p>
          <p
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            RU
          </p>
        </div>
      )}
    </div>
  );
};
