"use client";

import React, { useEffect, useState } from "react";
import { AddPhotos } from "./add-photos";
import { UploadPhotos } from "./upload-photos";
import { Approve } from "./approve";

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const DriverLicense = () => {
  const [content, setContent] = useState<string>("warning");

  useEffect(() => {
    const cachedContent = localStorage.getItem("content");
    const cachedTime = localStorage.getItem("contentTimestamp");

    if (cachedContent && cachedTime) {
      const now = Date.now();
      const cacheTime = parseInt(cachedTime, 10);

      if (now - cacheTime < CACHE_DURATION) {
        setContent(cachedContent);
      } else {
        localStorage.removeItem("content");
        localStorage.removeItem("contentTimestamp");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("content", content);
    localStorage.setItem("contentTimestamp", Date.now().toString());
  }, [content]);

  const renderContent = () => {
    if (content === "warning") {
      return <AddPhotos setValue={setContent} />;
    } else if (content === "upload") {
      return <UploadPhotos />;
    } else if (content === "approve") {
      return <Approve />;
    } else {
      return <AddPhotos setValue={setContent} />;
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-lg px-3 lg:px-7 py-8">
      <h1 className="text-[22px] font-semibold">Verify your driver license</h1>
      {renderContent()}
    </div>
  );
};
