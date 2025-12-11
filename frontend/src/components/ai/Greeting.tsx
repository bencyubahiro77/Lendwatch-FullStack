import { Sparkles } from 'lucide-react';

export default function Greeting({ name }: { name?: string }) {
    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour >= 5 && hour < 12) {
            return 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            return 'Good afternoon';
        } else if (hour >= 17 && hour < 22) {
            return 'Good evening';
        } else {
            return 'Good night';
        }
    };

    const getFirstName = (name?: string) => {
        if (!name) return '';
        return name.trim().split(/\s+/)[0];
    };

    const greeting = getGreeting();
    const firstName = getFirstName(name);
    return (
        <div className="flex flex-col items-center justify-center h-full px-4">
            <Sparkles className="h-12 w-12 text-primary mb-4" />
            <h2 className="text-2xl font-serif mb-2">{greeting}, {firstName}</h2>
            <p className="text-muted-foreground text-center">
                How can I help you today?
            </p>
        </div>
    );
}
