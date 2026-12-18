'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewUser() {
    const router = useRouter();

    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});

    const validateForm = () => {
        const newErrors = {};

        if (!firstname.trim()) {
            newErrors.firstname = 'Укажите имя';
        } else if (firstname.trim().length < 2) {
            newErrors.firstname = "Имя должно содержать не менее 2 символов";
        }

        if (!lastname.trim()) {
            newErrors.lastname = 'Укажите фамилию';
        } else if (lastname.trim().length < 2) {
            newErrors.lastname = "Фамилия должна содержать не менее 2 символов";
        }

        if (!email.trim()) {
            newErrors.email = 'Укажите электронную почту';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "Некорректный адрес электронной почты";
        }

        if (!password) {
            newErrors.password = 'Укажите пароль';
        } else if (password.length < 8) {
            newErrors.password = "Пароль должен содержать не менее 8 символов";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstname, lastname, email, password }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || 'Ошибка создания пользователя');
            }

            router.push('/login');
        } catch (error) {
            setErrors({ submit: error.message || 'Произошла ошибка' });
        }
    };

    return (
        <div className="max-w-md mx-auto p-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">{"Создать пользователя"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {errors.submit && <p className="text-red-500 text-sm">{errors.submit}</p>}

                        <div className="space-y-2">
                            <Label htmlFor="firstname">{"Имя"}</Label>
                            <Input
                                type="text"
                                id="firstname"
                                value={firstname}
                                onChange={e => setFirstname(e.target.value)}
                                className={errors.firstname ? 'border-red-500' : ''}
                                placeholder="Имя"
                            />
                            {errors.firstname && <p className="text-red-500 text-sm">{errors.firstname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastname">{"Фамилия"}</Label>
                            <Input
                                type="text"
                                id="lastname"
                                value={lastname}
                                onChange={e => setLastname(e.target.value)}
                                className={errors.lastname ? 'border-red-500' : ''}
                                placeholder="Фамилия"
                            />
                            {errors.lastname && <p className="text-red-500 text-sm">{errors.lastname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">{"Электронная почта"}</Label>
                            <Input
                                type="email"
                                id="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className={errors.email ? 'border-red-500' : ''}
                                placeholder="Электронная почта"
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">{"Пароль"}</Label>
                            <Input
                                type="password"
                                id="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className={errors.password ? 'border-red-500' : ''}
                                placeholder="Пароль"
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <Button type="submit" className="w-full">{"Создать пользователя"}</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}