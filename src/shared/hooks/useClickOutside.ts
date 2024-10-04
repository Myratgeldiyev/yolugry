import { useRef, useEffect } from "react";

const useClickOutside = (targetRef, cb) => {
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (targetRef.current && !targetRef.current.contains(event.target)) {
        console.log("click outside");
        cb();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [targetRef, cb]);
};

export default useClickOutside;
