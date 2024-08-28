// "use client";
// import React, { useEffect, useRef, useState } from "react";

// const Notifications: React.FC = () => {
//   const ws = useRef<WebSocket | null>(null);
//   const [notifications, setNotifications] = useState<any[]>([]);
//   useEffect(() => {
//     ws.current = new WebSocket("ws://127.0.0.1:8000/ws/notifications");

//     ws.current.onopen = () => {
//       console.log("WebSocket connected");

//       const message = {
//         action: "list_notifications",
//         page: 1,
//         page_size: 2,
//       };

//       ws.current?.send(JSON.stringify(message));
//     };

//     ws.current.onmessage = (event) => {
//       console.log("Server response:", event.data);
//       const data = JSON.parse(event.data);
//       setNotifications((prevNotifications) => [
//         ...prevNotifications,
//         ...data.notifications,
//       ]);
//     };

//     ws.current.onclose = () => {
//       console.log("WebSocket disconnected");
//     };

//     ws.current.onerror = (error) => {
//       console.error("WebSocket error:", error);
//     };

//     return () => {
//       ws.current?.close();
//     };
//   }, []);

//   return (
//     <div>
//       <h1>Bildirimler</h1>
//       <ul>
//         {notifications.map((notification, index) => (
//           <li key={index}>{JSON.stringify(notification)}</li>
//         ))}
//       </ul>
//     </div>
//   );
// };

// export default Notifications;

// // import { Container } from "@/shared/ui/container";
// // import { Sidebar } from "@/widgets/sidebar";
// // import { Notifications } from "./components";
// // import { Suspense } from "react";

// // export default function NotificationsPage() {
// //   return (
// //     <Container>
// //       <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
// //         <Sidebar />
// //         <Suspense>
// //           <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll shadow-md flex flex-col bg-white rounded-3xl py-8 px-7">
// //             {/* <Notifications /> */}
// //           </div>
// //         </Suspense>
// //       </div>
// //     </Container>
// //   );
// // }
