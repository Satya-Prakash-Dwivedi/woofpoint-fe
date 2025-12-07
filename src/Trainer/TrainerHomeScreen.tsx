
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Modal,
    Alert,
    ActivityIndicator,
    ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useIsFocused } from '@react-navigation/native';
import { RootStackParamList } from "../../App";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as Animatable from "react-native-animatable";
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Menu01Icon, UserCircleIcon, CancelCircleIcon, FileEditIcon, LogoutSquare02Icon, ArrowRight01Icon, AddCircleIcon, PartyIcon, Award05Icon, LeftToRightListBulletIcon } from '@hugeicons/core-free-icons';
import config from "../config";
import Colors from "../constants/Colors";

type Props = NativeStackScreenProps<RootStackParamList, "TrainerHome">;

interface Service {
    type: string;
    price: number;
    duration: number;
}

interface TrainerProfileData {
    firstName: string;
    yearsOfExperience: number;
    services: Service[];
    isProfileComplete: boolean;
    areServicesAdded: boolean;
}

const TrainerHome: React.FC<Props> = ({ navigation, route }) => {
    const { token } = route.params;
    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [profileData, setProfileData] = useState<TrainerProfileData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const isFocused = useIsFocused();

    const fetchProfileData = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${config.apiUrl}/trainer/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = response.data;
            
            const isProfileComplete = !!(data.portfolio?.bio);
            const areServicesAdded = data.services && data.services.length > 0;
            
            setProfileData({
                firstName: data.firstName ?? "Trainer",
                yearsOfExperience: data.businessInfo?.yearsOfExperience ?? 0,
                services: data.services ?? [],
                isProfileComplete,
                areServicesAdded,
            });
        } catch (err) {
            console.error("Error fetching profile data", err);
            setProfileData({
                firstName: "Trainer",
                yearsOfExperience: 0,
                services: [],
                isProfileComplete: false,
                areServicesAdded: false,
            })
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isFocused) {
            fetchProfileData();
        }
    }, [isFocused, token]);

    const toggleMenu = () => setIsMenuVisible(!isMenuVisible);

    const handleEditProfile = () => {
        setIsMenuVisible(false);
        navigation.navigate('EditTrainerProfile', { token });
    };
    
    const handleNavigateToProfile = () => {
        setIsMenuVisible(false);
        navigation.navigate('TrainerProfile');
    }

    const handleLogout = async () => {
        setIsMenuVisible(false);
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout', style: 'destructive',
                onPress: async () => {
                    try {
                        await axios.post(`${config.apiUrl}/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } });
                    } catch (error) {
                        console.log('Logout API call failed, but continuing with local logout:', error);
                    }
                    await AsyncStorage.removeItem('authToken');
                    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
                },
            },
        ]);
    };
    
    const renderContent = () => {
        if (isLoading) {
            return <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />;
        }

        if (!profileData || !profileData.isProfileComplete || !profileData.areServicesAdded) {
            return (
                <View>
                    <Animatable.View animation="fadeInDown" duration={800} style={styles.welcomeContainer}>
                        <Text style={styles.welcomeTitle}>Let's Get You Set Up, {profileData?.firstName}!</Text>
                        <Text style={styles.welcomeText}>Complete the steps below to start connecting with dog owners.</Text>
                    </Animatable.View>

                    {!profileData?.isProfileComplete && (
                        <Animatable.View animation="fadeInUp" delay={200} duration={800}>
                            <TouchableOpacity style={styles.card} onPress={handleEditProfile}>
                                <View style={styles.cardIcon}><HugeiconsIcon icon={UserCircleIcon} size={32} color={Colors.white} /></View>
                                <View style={styles.cardTextContainer}>
                                    <Text style={styles.cardTitle}>Complete Your Profile</Text>
                                    <Text style={styles.cardSubtitle}>Add your photo, bio, and experience.</Text>
                                </View>
                                <HugeiconsIcon icon={ArrowRight01Icon} size={24} color={Colors.primary} />
                            </TouchableOpacity>
                        </Animatable.View>
                    )}
                    
                    {!profileData?.areServicesAdded && (
                         <Animatable.View animation="fadeInUp" delay={profileData?.isProfileComplete ? 200 : 400} duration={800}>
                            <TouchableOpacity style={styles.card} onPress={handleEditProfile}>
                                <View style={[styles.cardIcon, { backgroundColor: Colors.secondary }]}><HugeiconsIcon icon={AddCircleIcon} size={32} color={Colors.white} /></View>
                                <View style={styles.cardTextContainer}>
                                    <Text style={styles.cardTitle}>Add Your Services</Text>
                                    <Text style={styles.cardSubtitle}>Define the training you offer and your rates.</Text>
                                </View>
                                <HugeiconsIcon icon={ArrowRight01Icon} size={24} color={Colors.secondary} />
                            </TouchableOpacity>
                        </Animatable.View>
                    )}
                </View>
            );
        }

        return (
            <ScrollView showsVerticalScrollIndicator={false}>
                <Animatable.View animation="fadeIn" duration={800}>
                    <View style={styles.dashboardHeader}>
                        <Text style={styles.dashboardTitle}>Welcome, {profileData.firstName}!</Text>
                        <Text style={styles.dashboardSubtitle}>Here's a summary of your profile.</Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={styles.statIcon}><HugeiconsIcon icon={Award05Icon} /></View>
                        <View>
                            <Text style={styles.statValue}>{profileData.yearsOfExperience}+ Years</Text>
                            <Text style={styles.statLabel}>Of Experience</Text>
                        </View>
                    </View>
                    
                    <View style={styles.serviceSection}>
                        <View style={styles.serviceHeader}>
                             <HugeiconsIcon icon={LeftToRightListBulletIcon} />
                            <Text style={styles.sectionTitle}>Your Services</Text>
                        </View>
                        {profileData.services && profileData.services.length > 0 ? (
                            profileData.services.map((service, index) => (
                                <View key={index} style={styles.serviceCard}>
                                    <Text style={styles.serviceName}>{service.type}</Text>
                                    <Text style={styles.serviceDetails}>${service.price} / {service.duration} mins</Text>
                                </View>
                            ))
                        ) : (
                            <Text>No services added yet.</Text>
                        )}
                    </View>
                </Animatable.View>
            </ScrollView>
        )
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Dashboard</Text>
                <TouchableOpacity onPress={toggleMenu} style={styles.menuButton}>
                    <HugeiconsIcon icon={Menu01Icon} size={25} strokeWidth={1.5} color={Colors.heading} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>{renderContent()}</View>

            <Modal animationType="fade" transparent={true} visible={isMenuVisible} onRequestClose={toggleMenu}>
                <TouchableOpacity style={styles.modalOverlay} onPress={toggleMenu} activeOpacity={1}>
                    <View style={styles.menuContainer}>
                        <View style={styles.menuHeader}>
                            <Text style={styles.menuTitle}>Menu</Text>
                            <TouchableOpacity onPress={toggleMenu}><HugeiconsIcon icon={CancelCircleIcon} /></TouchableOpacity>
                        </View>
                        <View style={styles.menuItems}>
                            <TouchableOpacity style={styles.menuItem} onPress={handleNavigateToProfile}>
                                <HugeiconsIcon icon={UserCircleIcon} size={20} />
                                <Text style={styles.menuItemText}>View Profile</Text>
                                <HugeiconsIcon icon={ArrowRight01Icon} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
                                <HugeiconsIcon icon={FileEditIcon} />
                                <Text style={styles.menuItemText}>Edit Profile</Text>
                                <HugeiconsIcon icon={ArrowRight01Icon} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                <HugeiconsIcon icon={LogoutSquare02Icon} />
                                <Text style={[styles.menuItemText, { color: Colors.primary }]}>Logout</Text>
                                <HugeiconsIcon icon={ArrowRight01Icon} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

export default TrainerHome;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
    headerTitle: { fontSize: 20, fontWeight: "bold", color: Colors.heading, fontFamily: "SF-Pro-Rounded-Bold" },
    menuButton: {},
    content: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
    welcomeContainer: { marginBottom: 30, alignItems: 'center', paddingHorizontal: 10 },
    welcomeTitle: { fontSize: 26, fontFamily: "SF-Pro-Rounded-Bold", color: Colors.heading, textAlign: 'center', marginBottom: 8 },
    welcomeText: { fontSize: 16, color: Colors.paragraph, textAlign: 'center', lineHeight: 24 },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
    cardIcon: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15, backgroundColor: Colors.primary },
    cardTextContainer: { flex: 1 },
    cardTitle: { fontSize: 17, fontFamily: "SF-Pro-Rounded-Semibold", color: Colors.heading, marginBottom: 2 },
    cardSubtitle: { fontSize: 14, color: Colors.paragraph, lineHeight: 20 },
    dashboardHeader: { paddingVertical: 10, marginBottom: 20 },
    dashboardTitle: { fontSize: 26, fontFamily: "SF-Pro-Rounded-Bold", color: Colors.heading, marginBottom: 4 },
    dashboardSubtitle: { fontSize: 16, color: Colors.paragraph },
    statCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 16, padding: 20, marginBottom: 25 },
    statIcon: { marginRight: 15, backgroundColor: 'rgba(233, 123, 71, 0.1)', padding: 12, borderRadius: 12 },
    statValue: { fontSize: 20, color: Colors.heading, fontWeight: 'bold' },
    statLabel: { fontSize: 14, color: Colors.paragraph, marginTop: 2 },
    sectionTitle: { fontSize: 20, fontFamily: "SF-Pro-Rounded-Semibold", color: Colors.heading, marginLeft: 8 },
    serviceSection: { marginBottom: 20 },
    serviceHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    serviceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 12, padding: 15, marginBottom: 10 },
    serviceName: { fontSize: 16, fontWeight: '600', color: Colors.paragraph },
    serviceDetails: { fontSize: 15, color: Colors.primary, fontWeight: '500' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)' },
    menuContainer: { backgroundColor: Colors.white, position: 'absolute', right: 10, top: 80, width: 250, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
    menuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
    menuTitle: { fontSize: 18, fontWeight: '600', color: Colors.heading },
    menuItems: { padding: 8 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, borderRadius: 8 },
    menuItemText: { flex: 1, fontSize: 16, color: Colors.paragraph, fontWeight: '500', marginLeft: 12 },
});
