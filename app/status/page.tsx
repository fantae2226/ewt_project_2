'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StatusSearchPage(){
    const [code, setCode] = useState("");
    const router = useRouter();

    function handleSubmit(e: React.FormEvent){
        e.preventDefault();
        if(code.trim()){
            router.push(`/status/${code.trim().toUpperCase()}`);
        }
    }

    return (
        <div>
            <h1>Check Request Status</h1>
            <form onSubmit={handleSubmit}>
                <label htmlFor="code">Tracking code:</label> &nbsp;
                <input id="code" type="text" value={code}
                    onChange={ (e) => setCode(e.target.value) } /> &nbsp;
                <input type="submit" value="Check Status" />
            </form>
        </div>
    );
}