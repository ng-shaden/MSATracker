import {PageHeader} from "../../components/PageHeader.tsx";
import {
    Box,
    CardContent,
    Stack,
    Card,
    CardHeader,
    Skeleton,
    Divider,
} from "@mui/material";
import {UserAuth} from "../../context/AuthContextProvider.tsx";
import {ProfileCard} from "../../components/profile/ProfileCard.tsx";
import {PreferencesCard} from "../../components/profile/PreferencesCard.tsx";
import {useUpdateUser} from "../../hooks/UseUser.ts";
import {type SubmitEvent, useState, Fragment, type ReactNode} from "react";
import type {UpdateUserDto} from "../../model/User.ts";
import {SwitchSetting} from "../../components/profile/SwitchSetting.tsx";
import {PersonalInformationForm} from "../../components/profile/PersonalInformationForm.tsx";
import {QueryBoundary} from "../../components/fallback-states/QueryBoundary.tsx";

export function ProfilePage() {
    return (
        <QueryBoundary skeleton={<ProfilePageFallback/>}>
            <ProfilePageContent/>
        </QueryBoundary>
    );
}

export function ProfilePageContent() {
    const {user} = UserAuth()
    const {updateUser, isPending, error} = useUpdateUser();
    const [isEditing, setIsEditing] = useState(false);

    const [formValues, setFormValues] = useState<UpdateUserDto>({
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
    });

    const handleStartEditing = () => {
        setFormValues({
            firstName: user?.firstName ?? "",
            lastName: user?.lastName ?? "",
        });

        setIsEditing(true);
    };

    const handleFieldChange = (field: keyof UpdateUserDto, value: string) => {
        setFormValues((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSave = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        updateUser(formValues, {
            onSuccess: () => {
                setIsEditing(false);
            },
        });
    };

    const handleCancel = () => {
        setFormValues({
            firstName: user?.firstName ?? "",
            lastName: user?.lastName ?? "",
        });
        setIsEditing(false);
    };

    return (
        <Box my={{xs: 10, xl: 5}} ml={{xs: 2, md: 8}} mr={{xs: 2, sm: 0, md: 8}}>
            <Stack direction={{xs: "column", md: "row"}} spacing={{xs: 5, xl: 10}}>
                <Box>
                    <PageHeader overline={"Account"} title={"Your"} titleSuffix={"Profile."}
                                subtitle={"Manage how you appear across your library."}/>
                    <ProfileCard/>
                </Box>
                <Stack flex={1} height={"100%"} spacing={2}>
                    <PreferencesCard
                        title={"Personal information"}
                        subtitle={"Your account details and identity."}
                        showEditButton={true}
                        isEditing={isEditing}
                        isPending={isPending}
                        onEdit={handleStartEditing}
                        onCancel={handleCancel}
                    >
                        <PersonalInformationForm
                            formValues={formValues}
                            isEditing={isEditing}
                            isPending={isPending}
                            error={error}
                            onFieldChange={handleFieldChange}
                            onSubmit={handleSave}
                        />
                    </PreferencesCard>
                    <PreferencesCard title={"Personal preferences"} subtitle={"Control how the app behaves."}
                                     showEditButton={false}>
                        <CardContent>
                            <Stack spacing={4} p={3}>
                                <SwitchSetting
                                    title="Show media backdrop"
                                    description="Show the media backdrop as a background on the detail page."
                                    preferenceKey="showMediaBackdrop"
                                />

                                <SwitchSetting
                                    title="Username as display name"
                                    description="Use your username instead of your first name across the app."
                                    preferenceKey="usernameAsDisplayName"
                                />

                                <SwitchSetting
                                    title="Show extra information"
                                    description="Display labels alongside icons or instead of icons to explain what they do. Recommended for new users."
                                    preferenceKey="showExtraLabels"
                                />
                            </Stack>
                        </CardContent>
                    </PreferencesCard>
                </Stack>
            </Stack>
        </Box>
    )
}

function ProfilePageFallback() {
    return (
        <Box my={{xs: 10, xl: 5}} ml={{xs: 2, md: 8}} mr={{xs: 2, sm: 0, md: 8}}>
            <Stack direction={{xs: "column", md: "row"}} spacing={{xs: 5, xl: 10}}>
                <Stack width={{xs: "100%", md: 440}} spacing={{xs: 18, md: 10}}>
                    <PageHeaderSkeleton/>
                    <ProfileCardSkeleton/>
                </Stack>
                <Stack flex={1} height={"100%"} spacing={2}>
                    <PreferencesCardSkeleton hasAction>
                        <CardContent>
                            <Stack spacing={5} p={3}>
                                {Array.from({length: 2}).map((_, i) => (
                                    <Stack key={i} direction={{xs: "column", sm: "row", md: "column", lg: "row"}}
                                           spacing={4}>
                                        <FieldSkeleton/>
                                        <FieldSkeleton/>
                                    </Stack>
                                ))}
                            </Stack>
                        </CardContent>
                    </PreferencesCardSkeleton>
                    <PreferencesCardSkeleton>
                        <CardContent>
                            <Stack spacing={4} p={3}>
                                {Array.from({length: 3}).map((_, i) => (
                                    <SwitchSettingSkeleton key={i}/>
                                ))}
                            </Stack>
                        </CardContent>
                    </PreferencesCardSkeleton>
                </Stack>
            </Stack>
        </Box>
    );
}

function PageHeaderSkeleton() {
    return (
        <Stack>
            {/* overline */}
            <Skeleton variant="text" sx={{fontSize: "0.8rem", width: {xs: 80, md: 70}}}/>
            {/* title + suffix */}
            <Skeleton variant="text"
                      sx={{fontSize: {xs: "2.5rem", sm: "3rem", md: "4rem"}, width: {xs: 150, md: 350}}}/>
            {/* subtitle */}
            <Skeleton variant="text" sx={{fontSize: "1rem", width: {xs: 220, md: 310}}}/>
        </Stack>
    );
}

function ProfileCardSkeleton() {
    return (
        <Card variant="outlined" sx={{borderRadius: 4, mt: {xs: 10}, mb: {xs: 0}}}>
            <CardHeader action={<Skeleton variant="circular" width={25} height={25} sx={{mr: 1, mt: 1}}/>}/>
            <CardContent sx={{textAlign: "center"}}>
                <Stack spacing={3} justifyContent="center" alignItems="center" py={3}>
                    <Skeleton variant="circular" width={100} height={100}/>
                    <Stack alignItems="center">
                        <Skeleton variant="text" sx={{fontSize: "2rem", width: {xs: 200, md: 250}}}/>
                        <Skeleton variant="text" width={80} sx={{fontSize: "0.8rem"}}/>
                    </Stack>
                    <Skeleton variant="rounded" width={140} height={32} sx={{borderRadius: 4}}/>
                </Stack>
            </CardContent>

            <Divider sx={{mx: 3}}/>

            <CardContent>
                <Stack direction="row" justifyContent="space-around" alignItems="center">
                    {Array.from({length: 4}).map((_, i) => (
                        <Fragment key={i}>
                            <Stack spacing={0.5} alignItems="center" sx={{flex: 1}}>
                                <Skeleton variant="text" width={28} sx={{fontSize: "1.4rem"}}/>
                                <Skeleton variant="text" sx={{fontSize: "0.8rem", width: {xs: 45, md: 56}}}/>
                            </Stack>
                            {i < 3 && <Divider orientation="vertical" flexItem/>}
                        </Fragment>
                    ))}
                </Stack>
            </CardContent>
        </Card>
    );
}

function PreferencesCardSkeleton({children, hasAction = false}: { children: ReactNode; hasAction?: boolean }) {
    return (
        <Card variant="outlined" sx={{flex: 1, height: "100%", borderRadius: 4}}>
            <CardHeader
                title={<Skeleton variant="text" sx={{fontSize: "1.2rem", width: {xs: 120, md: 180}}}/>}
                subheader={<Skeleton variant="text" sx={{fontSize: "0.8rem", width: {xs: 140, md: 240}}}/>}
                action={hasAction && <Skeleton variant="circular" width={30} height={30} sx={{mr: 0.5}}/>}
                sx={{p: 5}}
            />
            <Divider/>
            {children}
        </Card>
    );
}

function FieldSkeleton() {
    return (
        <Stack spacing={1} flex={1}>
            <Skeleton variant="text" width={80} sx={{fontSize: "0.75rem"}}/>
            <Skeleton variant="rounded" height={56} sx={{borderRadius: 2}}/>
        </Stack>
    );
}

function SwitchSettingSkeleton() {
    return (
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Stack flex={1}>
                <Skeleton variant="text" sx={{fontSize: "1rem", width: {xs: 100, md: 180}}}/>
                <Skeleton variant="text" width="70%" sx={{fontSize: "0.8rem"}}/>
            </Stack>
            <Skeleton variant="rounded" width={50} height={26} sx={{borderRadius: 13, flexShrink: 0}}/>
        </Stack>
    );
}