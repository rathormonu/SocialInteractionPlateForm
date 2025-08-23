import React, { useRef, useEffect } from "react";

function ChatWindow({
    selectedUser,
    user,
    messages,
    newMessage,
    setNewMessage,
    handleSendMessage,
    setSelectedUser,
}) {
    const dummy = useRef();

    useEffect(() => {
        dummy.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="mt-6 border-t pt-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold">
                    Chat with {selectedUser.username || selectedUser.email}
                </h3>
                <button
                    onClick={() => setSelectedUser(null)}
                    className="text-sm text-blue-500 hover:underline"
                >
                    ← Back
                </button>
            </div>
            <div
                style={{
                    height: "300px",
                    overflowY: "auto",
                    border: "1px solid #ccc",
                    padding: "10px",
                    borderRadius: "8px",
                    marginBottom: "10px",
                }}
            >
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        style={{
                            textAlign: msg.senderId === user.uid ? "right" : "left",
                            marginBottom: "8px",
                        }}
                    >
                        <div
                            style={{
                                display: "inline-block",
                                backgroundColor:
                                    msg.senderId === user.uid ? "#DCF8C6" : "#FFF",
                                padding: "8px 12px",
                                borderRadius: 20,
                                maxWidth: "75%",
                            }}
                        >
                            <div style={{ fontSize: 12, color: "#555" }}>
                                {msg.senderName}
                            </div>
                            <div>{msg.text}</div>
                            {msg.createdAt && (
                                <div style={{ fontSize: 10, color: "#888", marginTop: 2 }}>
                                    {msg.createdAt?.toDate
                                        ? msg.createdAt.toDate().toLocaleTimeString()
                                        : ""}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={dummy} />
            </div>
            <form
                className="flex gap-2"
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (newMessage.trim()) {
                        try {
                            await handleSendMessage(e);
                        } catch (error) {
                            console.error('Failed to send message:', error);
                        }
                    }
                }}
            >
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={async (e) => {
                        if (e.key === 'Enter' && !e.shiftKey && newMessage.trim()) {
                            e.preventDefault();
                            try {
                                await handleSendMessage(e);
                            } catch (error) {
                                console.error('Failed to send message:', error);
                            }
                        }
                    }}
                    placeholder="Type your message..."
                    className="flex-grow p-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors disabled:opacity-50"
                    disabled={!newMessage.trim()}
                >
                    Send
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
