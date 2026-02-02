
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { User, Bell, Shield, LogOut, ChevronRight, Mail, Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";

export function ProfileScreen() {
    const { profile, user, signOut, updateProfile } = useAuth();
    const [displayName, setDisplayName] = useState(profile?.display_name || "");
    const [isEditing, setIsEditing] = useState(false);

    const handleSaveName = async () => {
        await updateProfile({ display_name: displayName });
        setIsEditing(false);
    };

    const togglePreference = async (key: string) => {
        if (!profile) return;
        const newPrefs = {
            ...profile.notification_preferences,
            [key]: !profile.notification_preferences[key]
        };
        await updateProfile({ notification_preferences: newPrefs });
    };

    return (
        <div className="flex flex-col min-h-full pb-32 animate-fade-in">
            <div className="px-6 py-8">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Profile</h1>
                <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
            </div>

            <div className="px-4 space-y-6 max-w-2xl mx-auto w-full">
                {/* Profile Header Card */}
                <div className="glass-card rounded-[2rem] p-6 bg-card/50 border-border/50 shadow-sm">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative group">
                            <Avatar className="h-24 w-24 ring-4 ring-primary/10 shadow-xl">
                                <AvatarImage src={profile?.avatar_url || ""} />
                                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-2xl font-bold">
                                    {profile?.display_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <Button size="icon" variant="secondary" className="absolute bottom-0 right-0 rounded-full h-8 w-8 shadow-md border-border">
                                <Camera className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="mt-4 w-full px-4">
                            {isEditing ? (
                                <div className="flex items-center gap-2 mt-2">
                                    <Input
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="text-center font-semibold text-lg h-10 rounded-xl"
                                        placeholder="Enter your name"
                                        autoFocus
                                    />
                                    <Button onClick={handleSaveName} size="sm" className="rounded-xl">Save</Button>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2" onClick={() => setIsEditing(true)}>
                                    <h2 className="text-xl font-bold text-foreground cursor-pointer hover:text-primary transition-colors">
                                        {profile?.display_name || 'Set Name'}
                                    </h2>
                                </div>
                            )}
                            <div className="flex items-center justify-center gap-1.5 mt-1 text-muted-foreground">
                                <Mail className="h-3.5 w-3.5" />
                                <span className="text-sm">{user?.email}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Settings Groups */}
                <div className="space-y-4">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-2">Account Settings</h3>
                    <div className="bg-card/30 rounded-[1.5rem] border border-border/40 overflow-hidden">
                        <SettingItem
                            icon={<Bell className="h-4 w-4 text-orange-500" />}
                            title="Weekly Digest"
                            description="Summary of your spending habits"
                            action={<Switch
                                checked={profile?.notification_preferences?.weekly_digest}
                                onCheckedChange={() => togglePreference('weekly_digest')}
                            />}
                        />
                        <SettingItem
                            icon={<Shield className="h-4 w-4 text-blue-500" />}
                            title="Soft Nudges"
                            description="Gentle reminders for unusual patterns"
                            action={<Switch
                                checked={profile?.notification_preferences?.soft_nudges}
                                onCheckedChange={() => togglePreference('soft_nudges')}
                            />}
                            isLast
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <Button
                        variant="destructive"
                        className="w-full h-14 rounded-2xl bg-destructive/10 hover:bg-destructive/20 text-destructive border-none shadow-none flex items-center justify-center gap-2"
                        onClick={() => signOut()}
                    >
                        <LogOut className="h-5 w-5" />
                        <span className="font-semibold">Sign Out</span>
                    </Button>
                </div>

                <div className="text-center pt-8">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Spend Mindfully v1.0.0</p>
                </div>
            </div>
        </div>
    );
}

interface SettingItemProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action: React.ReactNode;
    isLast?: boolean;
}

function SettingItem({ icon, title, description, action, isLast }: SettingItemProps) {
    return (
        <div className={`p-4 flex items-center justify-between ${!isLast ? 'border-b border-border/30' : ''}`}>
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                    {icon}
                </div>
                <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
            </div>
            {action}
        </div>
    );
}
