
export const log = async (database, user, action, category, info = {}) => {
    console.log("Action:", action, 'from', category, 'by', user)

    const { error_logs } = await database.from('action_logs').insert({ user: user, action: action, category: category, info: info });
    if (error_logs) console.log(error_logs);
}