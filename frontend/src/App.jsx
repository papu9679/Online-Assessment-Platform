import React from "react";
import { Routes, Route } from "react-router";

// components
import Navbar from "./components/navigation/Navbar.jsx";
import CheckUser from "./components/guards/CheckUser.jsx";
import ProtectedRoute from "./components/guards/ProtectedRoute.jsx";
import AdminRoute from "./components/guards/AdminRoute.jsx";

// pages
import Home from "./pages/public/Home.jsx";
import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/Signup.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";
import Profile from "./pages/profile/Profile.jsx";
import EditProfile from "./pages/profile/EditProfile.jsx";
import CreateQuiz from "./pages/quiz/CreateQuiz.jsx";
import QuizContinue from "./pages/quiz/QuizContinue.jsx";
import QuizAttempt from "./pages/quiz/QuizAttempt.jsx";
import QuizResult from "./pages/quiz/QuizResult.jsx";
import Overview from './pages/dashboard/Overview.jsx';
import MyQuizzes from './pages/dashboard/MyQuizzes.jsx';
import Analytics from './pages/dashboard/Analytics.jsx';
import QuizView from "./pages/quiz/QuizView.jsx";
import Unauthorized from "./pages/public/Unauthorized.jsx";
import Credits from './pages/payments/Credits.jsx';
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

// Layout
import DashboardLayout from "./layouts/DashboardLayout.jsx";

function App() {
    return (
        <>
            <Navbar></Navbar>

            <Routes>
                <Route path="/" element={<Home></Home>}></Route>
                <Route element={<CheckUser></CheckUser>}>
                    <Route path="/login" element={<Login></Login>}></Route>
                    <Route path="/signup" element={<Signup></Signup>}></Route>
                    <Route path="/forgot-password" element={<ForgotPassword></ForgotPassword>}></Route>
                </Route>
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                <Route element={<ProtectedRoute></ProtectedRoute>}>
                    <Route path="/profile" element={<Profile></Profile>}></Route>
                    <Route path="/edit-profile" element={<EditProfile></EditProfile>}></Route>
                    <Route path="/create-quiz" element={<CreateQuiz></CreateQuiz>}></Route>
                    <Route path="/quiz/:quizId/continue" element={<QuizContinue />} />
                    <Route path="/quiz/:quizId/attempt" element={<QuizAttempt></QuizAttempt>}></Route>
                    <Route path="/quiz/:quizId/result" element={<QuizResult></QuizResult>}></Route>
                    <Route path="/dashboard" element={<DashboardLayout></DashboardLayout>}>
                        <Route index element={<Overview></Overview>} />
                        <Route path="quizzes" element={<MyQuizzes></MyQuizzes>}/>
                        <Route path="credits" element={<Credits />} />
                        <Route path="analytics" element={<Analytics></Analytics>}/>
                    </Route>
                    <Route path="/quiz/:quizId/view" element={<QuizView></QuizView>}/>
                </Route>
                <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                </Route>
                
                <Route path="/*" element={<Unauthorized></Unauthorized>}></Route>

            </Routes>
        </>
    );
}

export default App;
