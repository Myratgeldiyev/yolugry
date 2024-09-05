import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import useUserStore from "@/shared/store/user/userStore";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

interface P {
  setValue: (val: string) => void;
  setSelfie: (file: File | null) => void;
  front: File | null;
  back: File | null;
}

export const UploadSelfie: React.FC<P> = ({
  setValue,
  setSelfie,
  front,
  back,
}) => {
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [disabled, setDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const selfieInputRef = useRef<HTMLInputElement>(null);
  const sendDriverLicense = useUserStore((state) => state.verifyLicense);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelfieFile(file);
      uploadFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelfieFile(file);
      uploadFile(file);
    }
  };

  const uploadFile = (file: File) => {
    setUploadStatus("uploading");
    const uploadInterval = setInterval(() => {
      setProgress((prevProgress) => {
        const newProgress = prevProgress + 10;
        if (newProgress >= 100) {
          clearInterval(uploadInterval);

          // Simulate an error in upload
          const isError = Math.random() < 0.3; // 30% chance of failure
          if (isError) {
            setUploadStatus("failed");
          } else {
            setUploadStatus("completed");
            setSelfieFile(file);
          }
        }
        return newProgress;
      });
    }, 500);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemoveFile = () => {
    setSelfieFile(null);
    setProgress(0);
    setUploadStatus("idle");
  };

  const handleRetryUpload = () => {
    if (selfieFile) {
      uploadFile(selfieFile);
    }
  };

  const handleButtonClick = () => {
    selfieInputRef.current?.click();
  };

  const handleSendDriverLicense = () => {
    setLoading(true);

    try {
      const data = new FormData();
      data.append("selfie", selfieFile || "");
      data.append("front", front || "");
      data.append("back", back || "");

      sendDriverLicense(data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      if (selfieFile) {
        setValue("approve");
        localStorage.setItem("approve", "approve");
      }
    }
  };

  useEffect(() => {
    if (uploadStatus === "completed") {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [uploadStatus]);

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-center gap-3 mt-5 w-full">
        <div className="flex items-center gap-2 text-[#525866]">
          <Icon type="check-upload" className="w-7 h-7 ml-1" color="#525866" />
          <p className="text-[18px] flex items-center">
            Driver license
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#525866" />
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-[--black-100] rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center text-white">
            2
          </span>
          <p className="text-[18px] font-semibold flex items-center">
            Selfie
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#000" />
          </p>
        </div>
        <div className="flex items-center gap-2 text-[#525866]">
          <span className="bg-white border border-[#525866] rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center">
            3
          </span>
          <p className="text-[18px] flex items-center">Approve</p>
        </div>
      </div>

      <div className="w-full flex flex-col gap-3 mt-8">
        <h1 className="text-[18px] font-semibold">Driver License</h1>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={`border border-dashed flex flex-col items-center justify-center gap-4 border-gray-300 rounded-lg p-4 text-center cursor-pointer ${
            uploadStatus === "idle" ? "" : "hidden"
          }`}
        >
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="upload-selfie"
            accept="image/*"
            ref={selfieInputRef}
          />
          <Icon type="download" color="#000" />
          <label htmlFor="upload-selfie" className="block">
            Choose a file or drag & drop or click to upload
            <span className="ml-1 font-bold text-[16px]">Selfie</span>
          </label>
          <p className="text-[#525866]">JPEG, PNG formats, up to 5 MB</p>
          <Button
            title="Upload File"
            className="w-[160px] border !rounded-lg !border-[--gray-150] !text-[#525866]"
            onClick={handleButtonClick}
          />
        </div>

        <div className={`${uploadStatus !== "idle" ? "mt-2" : "hidden"}`}>
          <div className="mt-2 flex justify-between items-center">
            {selfieFile && (
              <div className="flex border rounded-xl px-5 py-3 items-center gap-2 w-full flex-col justify-between">
                <div className="flex items-center gap-2 w-full justify-between">
                  <div className="flex items-center gap-4">
                    <Image
                      src="/File-format.svg"
                      alt="Selfie"
                      width={50}
                      height={50}
                      className="rounded-md"
                    />
                    <div className="flex flex-col">
                      <h1>Selfie.jpg</h1>
                      {uploadStatus === "completed" && (
                        <p className="text-[12px] text-green-500">Completed</p>
                      )}
                      {uploadStatus === "failed" && (
                        <p className="text-[12px] text-red-500">Failed</p>
                      )}
                    </div>
                  </div>
                  {uploadStatus === "failed" ? (
                    <Button
                      onClick={handleRetryUpload}
                      className="bg-red-500 text-white"
                      title="Try Again"
                    />
                  ) : (
                    <Button
                      onClick={handleRemoveFile}
                      className=""
                      icon={
                        <Icon type="close" color="#000" className="w-7 h-7" />
                      }
                    />
                  )}
                </div>
                <div className="w-full">
                  {uploadStatus === "uploading" && (
                    <>
                      <div className="w-full bg-gray-200 rounded-full">
                        <div
                          className="bg-blue-500 h-1 leading-none text-center text-white rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <Button
          disabled={disabled}
          isLoading={loading}
          title="Start"
          className="bg-[--black-100] !rounded-lg w-full h-[55px]"
          onClick={handleSendDriverLicense}
        />
      </div>
    </div>
  );
};
