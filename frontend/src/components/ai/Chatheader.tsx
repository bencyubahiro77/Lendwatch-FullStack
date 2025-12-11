import { Button } from "@/components/ui/button";
import { useAppDispatch } from "../../store/hooks";
import { clearMessages } from "../../store/slices/chatSlice";

export default function ChatHeader() {
    const dispatch = useAppDispatch();
    return (
        <header className="flex justify-end w-full p-4 ">
            <Button
                size="sm"
                onClick={() => dispatch(clearMessages())}
            >
                New Chat
            </Button>
        </header>
    );
}