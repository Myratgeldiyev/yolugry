import { Icon } from "@/app/[locale]/components/icon";
import { useTranslations } from "next-intl";

export const ContactUs = () => {
  const t = useTranslations("IndexPage");

  return (
    <div className="w-full flex flex-col   gap-3 h-auto bg-transparent">
      <div className="">
        <h1 className="font-semibold text-[20px]">{t("ContactUs")}</h1>
        <p className="text-[--gray-150] ">{t("ContactPlatforms")}</p>
      </div>
      <div className="flex md:flex-row flex-col gap-4 items-start mt-3 w-full justify-between">
        <div className="flex flex-col gap-3 w-[50%]">
          <h1 className="font-semibold text-[20px]">{t("CustomerSupport")}</h1>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="message" />
            <div>
              <p className="text-[--gray-150]">{t("ContactNumber")}</p>
              <span>+99362722899</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="mail" className="w-7" />
            <div>
              <p className="text-[--gray-150]">{t("EmailAddress")}</p>
              <span>help@yolugry.com9</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-[50%]">
          <h1 className="font-semibold text-[20px]">{t("SocialMedia")}</h1>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="insta" />
            <div>
              <p className="text-[--gray-150]">{t("ContactNumber")}</p>
              <span>+99362722899</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="tiktok" />
            <div>
              <p className="text-[--gray-150]">{t("ContactNumber")}</p>
              <span>help@yolugry.com</span>
            </div>
          </div>
          <div className="flex gap-1 items-center gap-2">
            <Icon color="#868C98" type="mail" className="w-7" />
            <div>
              <p className="text-[--gray-150]">{t("ContactNumber")}</p>
              <span>help@yolugry.com</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
