export const customers = [
    'Oliver Thompson',
    'Sophie Anderson',
    'James Mitchell',
    'Emma Roberts',
    'William Chen',
    'Isabella Martinez',
    'Alexander Davis',
    'Charlotte Wilson',
    'Henry Taylor',
    'Victoria Brown',
    'Jeroen de Jong',
    'Bessie Cooper',
    'Killan James',
    'Eleanor Pena',
    'Ronald Richards',
].map((name, id) => ({
    name,
    id,
    phone:
        '+90-' +
        (532 + id) +
        '-' +
        ((123 + 111 * id) % 1000) +
        '-' +
        ((4567 + id * 1111) % 10000),
    email: name.toLowerCase().replaceAll(' ', '.') + '@example.test',
    orders: [47, 156, 89, 234, 67, 145, 92, 178, 267, 123, 1246, 10, 6, 43, 1][
        id
    ],
    spent:
        [
            285, 890, 425, 1250, 378, 567, 445, 890, 1350, 678, 89, 215, 50,
            100, 24,
        ][id] * 1000,
    last: 'March ' + (19 - id) + ', 2024',
    active: id < 13,
}));
