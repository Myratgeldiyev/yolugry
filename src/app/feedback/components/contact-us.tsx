import { Icon } from "@/app/components/icon";

export const ContactUs = () => {
  return (
    <div className="w-full flex flex-col   gap-3 h-auto bg-transparent">
      <div className="">
        <h1 className="font-semibold text-[20px]">Contact us</h1>
        <p className="text-[--gray-150] ">
          You can get in touch with us through below platforms. Our Team will
          reach out to you as soon as it would be possible
        </p>
      </div>
      <div className="flex md:flex-row flex-col gap-4 items-start mt-3 w-full justify-between">
        <div className="flex flex-col gap-3 w-[50%]">
          <h1 className="font-semibold text-[20px]">Customer support</h1>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="message" />
            <div>
              <p className="text-[--gray-150]">Contact number</p>
              <span>+99362722899</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="mail" className="w-7" />
            <div>
              <p className="text-[--gray-150]">Email address</p>
              <span>help@yolugry.com9</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-[50%]">
          <h1 className="font-semibold text-[20px]">Social media</h1>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="insta" />
            <div>
              <p className="text-[--gray-150]">Contact number</p>
              <span>+99362722899</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="tiktok" />
            <div>
              <p className="text-[--gray-150]">Contact number</p>
              <span>help@yolugry.com</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="mail" className="w-7" />
            <div>
              <p className="text-[--gray-150]">Contact number</p>
              <span>help@yolugry.com</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
