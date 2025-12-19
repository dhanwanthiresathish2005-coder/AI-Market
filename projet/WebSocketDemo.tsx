import { useEffect } from "react";

export default function WebSocketDemo() {
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3001");

    ws.onopen = () => console.log("Connected to WS server");
    ws.onmessage = (event) => console.log("Received:", JSON.parse(event.data));
    ws.onclose = () => console.log("Disconnected from WS server");

    return () => ws.close();
  }, []);

  return <div>WebSocket Demo</div>;
}
