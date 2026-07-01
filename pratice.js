function canAccess(user, document, action){
    if (user.role === 'HR' && document.type === "employee"){
        return true;
    }

    //same department access
    if (user.department === document.department) {
        
    }
}