import { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { updateUserProfile } from '@/store/actions/usersActions';
import { fetchCurrentUser } from '@/store/actions/authActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/shared/FormField';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { validateRwandaPhoneNumber } from '@/utils/phoneValidation';

const PROFILE_FIELDS = [
    { key: 'full_name', label: 'Full Name', editable: true },
    { key: 'email', label: 'Email', editable: false },
    { key: 'phone_number', label: 'Phone Number', editable: true },
    { key: 'role', label: 'Role', editable: false },
] as const;

export default function SettingPage() {
    const dispatch = useAppDispatch();
    const { toast } = useToast();
    const { user } = useAppSelector((state) => state.auth);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({ full_name: '', phone_number: '' });
    const [errors, setErrors] = useState({ full_name: '', phone_number: '' });

    useEffect(() => {
        if (user) {
            setFormData({ full_name: user.full_name, phone_number: user.phone_number });
        }
    }, [user]);

    const validateForm = () => {
        const newErrors = {
            full_name: !formData.full_name.trim()
                ? 'Full name is required'
                : formData.full_name.trim().length < 2
                    ? 'Name must be at least 2 characters'
                    : '',
            phone_number: validateRwandaPhoneNumber(formData.phone_number) || '',
        };

        setErrors(newErrors);
        return !newErrors.full_name && !newErrors.phone_number;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm() || !user) return;

        setIsLoading(true);
        try {
            const result = await dispatch(updateUserProfile({ userId: user.id, data: formData }));

            if (updateUserProfile.fulfilled.match(result)) {
                await dispatch(fetchCurrentUser());
                toast({ title: 'Success', description: 'Profile updated successfully', variant: 'success' });
                setIsEditing(false);
            } else {
                toast({
                    title: 'Error',
                    description: result.payload as string || 'Failed to update profile',
                    variant: 'destructive'
                });
            }
        } catch (error) {
            toast({ title: 'Error', description: 'An unexpected error occurred', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        if (user) {
            setFormData({ full_name: user.full_name, phone_number: user.phone_number });
        }
        setErrors({ full_name: '', phone_number: '' });
        setIsEditing(false);
    };

    if (!user) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Card className='border-0 pl-6 shadow-none w-full'>
                <CardHeader className="px-0 flex flex-col flex-row justify-between items-center ">
                    <CardTitle>Profile Information</CardTitle>
                    <div className="justify-end md:mr-24 mr-6">
                        <Button onClick={() => setIsEditing(true)}>
                            Edit
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="px-0">
                    {!isEditing ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {PROFILE_FIELDS.map(({ key, label }) => (
                                    <div key={key} className="space-y-2">
                                        <div className="text-sm font-medium text-muted-foreground">{label}</div>
                                        <p className="text-base font-medium text-foreground">{user[key]}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    id="full_name"
                                    label="Full Name"
                                    value={formData.full_name}
                                    onChange={(value) => setFormData({ ...formData, full_name: value })}
                                    error={errors.full_name}
                                    placeholder="Enter your full name"
                                    required
                                    disabled={isLoading}
                                />
                                <FormField
                                    id="phone_number"
                                    label="Phone Number"
                                    type="tel"
                                    value={formData.phone_number}
                                    onChange={(value) => setFormData({ ...formData, phone_number: value })}
                                    error={errors.phone_number}
                                    placeholder="Enter phone number"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <Button type="submit" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </Button>
                                <Button type="button" variant="outline" onClick={handleCancel} disabled={isLoading}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}