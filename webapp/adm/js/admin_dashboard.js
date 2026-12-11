const API_BASE = "/api/admin";

const OPTION_LABELS = {
    BUYER: "구매자",
    SELLER: "판매자",
    ACTIVE: "정상",
    SUSPENDED: "정지",
    WITHDRAWN: "탈퇴",
    PENDING: "승인 대기",
    REQUESTED: "출금 신청",
    APPROVED: "승인 완료",
    REJECTED: "반려",
    APPROVE: "승인",
    REJECT: "반려",
    WITHDRAW: "철회",
    BEST: "베스트",
    SALE: "세일",
    NEW: "신상",
    BENEFIT: "특가",
    PAID: "결제 완료",
    SHIPPING: "배송 중",
    COMPLETED: "완료",
    CANCELED: "취소",
    AMOUNT: "금액 할인",
    PERCENT: "비율 할인",
    AVAILABLE: "사용 가능",
    USED: "사용 완료",
    EXPIRED: "기간 만료",
    NOTICE: "공지사항",
    FAQ: "자주 묻는 질문",
    MEMBER: "회원",
    ORDER: "주문",
    DELIVERY: "배송",
    CANCEL: "취소·환불",
    COUPON: "쿠폰",
    ETC: "기타"
};

const field = (name, label, options = {}) => ({
    name,
    label,
    ...options
});

const number = (name, label, options = {}) =>
    field(name, label, {
        type: "number",
        ...options
    });

const choice = (name, label, choices, options = {}) =>
    field(name, label, {
        choices: choices.split(" "),
        ...options
    });

const action = (
    label,
    method,
    path,
    fields,
    implemented = false,
    bodyFormat = "json",
    fixedBody = {}
) => ({
    label,
    method,
    path,
    fields,
    implemented,
    bodyFormat,
    fixedBody
});

const optional = {
    required: false
};

const id = (name, label) =>
    number(name, label, {
        min: 1,
        path: true
    });

const decision = () =>
    choice(
        "decision",
        "처리",
        "APPROVE REJECT"
    );

const MENU_PRESENTATION = {
    users: { label: "회원 정보관리", section: "회원 관리" },
    sellers: { label: "판매자 정보관리", section: "회원 관리" },
    products: { label: "상품 검증·승인", section: "상품·주문" },
    catalog: { label: "카테고리·기획전", section: "상품·주문" },
    orders: { label: "주문·배송 현황", section: "상품·주문" },
    settlements: { label: "판매자 정산·수수료", section: "판매 운영" },
    coupons: { label: "쿠폰 관리", section: "판매 운영" },
    inquiries: { label: "1:1 문의 관리", section: "고객 지원" },
    posts: { label: "공지사항·FAQ", section: "고객 지원" }
};

const CRUD_PRESENTATION = {
    read: {
        label: "조회",
        description: "목록이나 상세 정보를 확인하고 필요한 후속 작업으로 이동합니다."
    },
    create: {
        label: "등록",
        description: "새로운 정보를 입력해 등록합니다."
    },
    update: {
        label: "수정·처리",
        description: "기존 정보나 업무 상태를 변경합니다."
    },
    delete: {
        label: "삭제·철회",
        description: "사용 중인 항목을 철회하거나 비활성 상태로 변경합니다."
    }
};

const ACTION_DESCRIPTIONS = {
    "구매자 목록 조회": "구매자를 검색하고 상세 정보 확인 또는 상태 변경으로 이동합니다.",
    "판매자 목록 조회": "판매자를 검색하고 상세 정보, 입점 처리 또는 상태 변경으로 이동합니다.",
    "입점 신청 목록 조회": "승인 대기 중인 판매자를 확인하고 입점 승인·반려를 처리합니다.",
    "상품 목록 조회": "상품 상태를 기준으로 조회하고 상세 검토와 승인·반려·철회를 진행합니다.",
    "카테고리 목록 조회": "카테고리 구조를 확인하고 새 카테고리 등록 또는 기존 카테고리 수정으로 이동합니다.",
    "전체 주문 조회": "기간, 주문 상태, 판매자 기준으로 주문·배송 현황을 확인합니다.",
    "정산 내역 조회": "정산 내역을 조회하고 선택한 정산 건을 확정하거나 반려합니다.",
    "출금 신청 내역 조회": "출금 신청을 조회하고 선택한 신청 건을 승인하거나 반려합니다.",
    "쿠폰 목록 조회": "쿠폰을 조회하고 상세 확인, 신규 생성 또는 대상 회원 발급으로 이동합니다.",
    "1:1 문의 목록 조회": "문의 내용을 확인하고 답변이 필요한 문의의 답변 등록으로 이동합니다.",
    "공지사항·FAQ 작성": "게시판 유형을 선택한 뒤 새 공지사항 또는 FAQ를 작성합니다."
};

const menus = {
    users: [
        action(
            "구매자 목록 조회",
            "GET",
            "/users",
            [
                field(
                    "keyword",
                    "구매자 아이디 또는 이름",
                    optional
                ),
                choice(
                    "status",
                    "현재 상태",
                    "ACTIVE SUSPENDED WITHDRAWN",
                    optional
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true,
            "json",
            { role: "BUYER" }
        ),
        action(
            "구매자 상태 변경",
            "PATCH",
            "/users/{userId}/status",
            [
                field(
                    "userId",
                    "구매자 ID",
                    {
                        path: true
                    }
                ),
                choice(
                    "status",
                    "변경할 상태",
                    "ACTIVE SUSPENDED"
                ),
                field(
                    "memo",
                    "사유",
                    {
                        ...optional,
                        maxLength: 200
                    }
                )
            ],
            true
        )
    ],

    sellers: [
        action(
            "판매자 목록 조회",
            "GET",
            "/users",
            [
                field(
                    "keyword",
                    "판매자 아이디 또는 상호명",
                    optional
                ),
                choice(
                    "status",
                    "현재 상태",
                    "ACTIVE SUSPENDED WITHDRAWN PENDING APPROVED REJECTED",
                    optional
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true,
            "json",
            { role: "SELLER" }
        ),
        action(
            "입점 신청 목록 조회",
            "GET",
            "/users",
            [
                field(
                    "keyword",
                    "판매자 ID 또는 이름",
                    optional
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true,
            "json",
            {
                role: "SELLER",
                status: "PENDING"
            }
        ),
        action(
            "입점 신청 승인·반려",
            "PATCH",
            "/sellers/{sellerId}/approval",
            [
                field(
                    "sellerId",
                    "판매자 ID",
                    {
                        path: true
                    }
                ),
                decision(),
                field(
                    "reject_reason",
                    "반려 사유",
                    {
                        when: [
                            "decision",
                            "REJECT"
                        ]
                    }
                )
            ],
            true
        ),
        action(
            "판매자 상태 변경",
            "PATCH",
            "/users/{userId}/status",
            [
                field(
                    "userId",
                    "판매자 ID",
                    { path: true }
                ),
                choice(
                    "status",
                    "변경할 상태",
                    "ACTIVE SUSPENDED"
                ),
                field(
                    "memo",
                    "사유",
                    {
                        ...optional,
                        maxLength: 200
                    }
                )
            ],
            true
        )
    ],

    products: [
        action(
            "상품 목록 조회",
            "GET",
            "/products",
            [
                choice(
                    "status",
                    "상품 상태",
                    "PENDING APPROVED REJECTED WITHDRAWN",
                    {
                        ...optional,
                        labels: {
                            PENDING: "승인 대기",
                            APPROVED: "승인 완료",
                            REJECTED: "반려",
                            WITHDRAWN: "철회됨"
                        }
                    }
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true
        ),
        action(
            "상품 상세 조회",
            "GET",
            "/products/{productId}",
            [
                id(
                    "productId",
                    "상품 ID"
                )
            ],
            true
        ),
        action(
            "상품 승인",
            "PATCH",
            "/products/{productId}/approval",
            [
                id(
                    "productId",
                    "상품 ID"
                )
            ],
            true,
            "json",
            {
                decision: "APPROVE"
            }
        ),
        action(
            "상품 반려",
            "PATCH",
            "/products/{productId}/approval",
            [
                id(
                    "productId",
                    "상품 ID"
                )
            ],
            true,
            "json",
            {
                decision: "REJECT"
            }
        ),
        action(
            "상품 철회",
            "PATCH",
            "/products/{productId}/approval",
            [
                id(
                    "productId",
                    "상품 ID"
                )
            ],
            true,
            "json",
            {
                decision: "WITHDRAW"
            }
        )
    ],

    catalog: [
        action(
            "카테고리 목록 조회",
            "GET",
            "/api/categories",
            [],
            true
        ),
        action(
            "카테고리 등록",
            "POST",
            "/categories",
            [
                field(
                    "name",
                    "카테고리명",
                    {
                        maxLength: 20
                    }
                ),
                field(
                    "parent_id",
                    "상위 카테고리",
                    {
                        ...optional,
                        type:
                            "categorySelect"
                    }
                )
            ],
            true
        ),
        action(
            "카테고리 수정",
            "PUT",
            "/categories/{categoryId}",
            [
                id(
                    "categoryId",
                    "카테고리 ID"
                ),
                field(
                    "name",
                    "카테고리명",
                    {
                        maxLength: 20
                    }
                ),
                field(
                    "parent_id",
                    "상위 카테고리",
                    {
                        ...optional,
                        type:
                            "categorySelect"
                    }
                )
            ],
            true
        ),
        action(
            "베스트·세일·신상·특가 상품 지정·해제",
            "PUT",
            "/curations",
            [
                choice(
                    "curation",
                    "지정할 목록",
                    "BEST SALE NEW_ARRIVAL BENEFIT REMOVE",
                    {
                        labels: {
                            BEST: "베스트",
                            SALE: "세일",
                            NEW_ARRIVAL: "신상",
                            BENEFIT: "특가",
                            REMOVE: "지정 해제"
                        }
                    }
                ),
                field(
                    "product_ids",
                    "상품 ID 목록 (쉼표로 구분)",
                    {
                        type: "ids"
                    }
                )
            ],
            true
        )
    ],

    orders: [
        action(
            "전체 주문 조회",
            "GET",
            "/orders",
            [
                field(
                    "date_from",
                    "시작일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                field(
                    "date_to",
                    "종료일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                choice(
                    "status",
                    "주문 상품 상태",
                    "PAID SHIPPING COMPLETED CANCELED",
                    optional
                ),
                field(
                    "seller_id",
                    "판매자 아이디",
                    optional
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true
        )
    ],

    settlements: [
        action(
            "정산 내역 조회",
            "GET",
            "/settlements",
            [
                field(
                    "seller_id",
                    "판매자 아이디",
                    optional
                ),
                choice(
                    "status",
                    "정산 상태",
                    "PENDING COMPLETED CANCELED",
                    {
                        ...optional,
                        labels: {
                            PENDING: "보류 중",
                            COMPLETED: "완료됨",
                            CANCELED: "취소됨"
                        }
                    }
                ),
                field(
                    "date_from",
                    "시작일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                field(
                    "date_to",
                    "종료일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true
        ),

        action(
            "출금 신청 내역 조회",
            "GET",
            "/withdrawals",
            [
                field(
                    "seller_id",
                    "판매자 아이디",
                    optional
                ),
                choice(
                    "status",
                    "처리 상태",
                    "REQUESTED APPROVED REJECTED",
                    {
                        ...optional,
                        labels: {
                            REQUESTED: "요청됨",
                            APPROVED: "승인됨",
                            REJECTED: "거절됨"
                        }
                    }
                ),
                field(
                    "date_from",
                    "시작일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                field(
                    "date_to",
                    "종료일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true
        ),

        action(
            "수수료율 설정",
            "PATCH",
            "/sellers/{sellerId}/commission-rate",
            [
                field(
                    "sellerId",
                    "판매자 ID",
                    {
                        path: true
                    }
                ),
                number(
                    "commission_rate",
                    "수수료율 (0~1, 예: 0.1 = 10%)",
                    {
                        min: 0,
                        max: 1,
                        step: 0.0001
                    }
                )
            ],
            true
        ),

        action(
            "정산 확정·반려",
            "PATCH",
            "/settlements/{settlementId}",
            [
                id(
                    "settlementId",
                    "정산 ID"
                ),
                choice(
                    "decision",
                    "처리",
                    "COMPLETED CANCELED",
                    {
                        labels: {
                            COMPLETED: "확정 (완료됨)",
                            CANCELED: "반려 (취소됨)"
                        }
                    }
                )
            ],
            true
        ),

        action(
            "출금 승인·반려",
            "PATCH",
            "/withdrawals/{withdrawalId}",
            [
                id(
                    "withdrawalId",
                    "출금 신청 ID"
                ),
                choice(
                    "decision",
                    "처리",
                    "APPROVED REJECTED",
                    {
                        labels: {
                            APPROVED: "승인 (승인됨)",
                            REJECTED: "반려 (거절됨)"
                        }
                    }
                )
            ],
            true
        )
    ],

    coupons: [
        action(
            "쿠폰 목록 조회",
            "GET",
            "/coupons",
            [
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                ),
                field(
                    "date_from",
                    "시작일",
                    {
                        ...optional,
                        type: "date"
                    }
                ),
                field(
                    "date_to",
                    "종료일",
                    {
                        ...optional,
                        type: "date"
                    }
                )
            ],
            true
        ),

        action(
            "쿠폰 생성",
            "POST",
            "/coupons",
            [
                field(
                    "coupon_name",
                    "쿠폰명",
                    {
                        maxLength: 30
                    }
                ),
                choice(
                    "discount_type",
                    "할인 방식",
                    "AMOUNT PERCENT"
                ),
                number(
                    "discount_value",
                    "할인 값 (금액은 원, 비율은 1~100)"
                ),
                number(
                    "min_order_amount",
                    "최소 주문 금액",
                    {
                        ...optional,
                        min: 0
                    }
                ),
                field(
                    "valid_from",
                    "사용 시작일",
                    {
                        type: "date"
                    }
                ),
                field(
                    "valid_to",
                    "사용 종료일",
                    {
                        type: "date"
                    }
                )
            ],
            true
        ),

        action(
            "쿠폰 발급",
            "POST",
            "/coupons/{coupon_id}",
            [
                id(
                    "coupon_id",
                    "쿠폰 ID"
                ),
                field(
                    "target_user_ids",
                    "대상 회원 아이디 (쉼표로 구분)",
                    {
                        type: "stringList"
                    }
                )
            ],
            true
        )
    ],

    inquiries: [
        action(
            "1:1 문의 목록 조회",
            "GET",
            "/inquiries",
            [
                number(
                    "page",
                    "페이지",
                    {
                        ...optional,
                        min: 1,
                        defaultValue: 1
                    }
                )
            ],
            true
        ),

        action(
            "문의 답변 등록",
            "POST",
            "/inquiries/{inquiryId}/answer",
            [
                id(
                    "inquiryId",
                    "문의 ID"
                ),
                field(
                    "answer",
                    "답변 내용",
                    {
                        type: "textarea",
                        maxLength: 2000
                    }
                )
            ],
            true
        )
    ],

    posts: [
        action(
            "공지사항·FAQ 작성",
            "POST",
            "/posts",
            [
                choice(
                    "board_type",
                    "게시판",
                    "NOTICE FAQ"
                ),
                field(
                    "title",
                    "제목 또는 질문",
                    {
                        maxLength: 100
                    }
                ),
                field(
                    "content",
                    "내용 또는 답변",
                    {
                        type: "textarea"
                    }
                ),
                choice(
                    "faq_category",
                    "FAQ 분류",
                    "MEMBER ORDER DELIVERY CANCEL COUPON ETC",
                    {
                        when: [
                            "board_type",
                            "FAQ"
                        ]
                    }
                ),
                field(
                    "is_pinned",
                    "상단 고정",
                    {
                        type: "checkbox"
                    }
                )
            ],
            true
        )
    ]
};

function crudKeyForAction(item) {
    if (
        item?.label === "상품 철회"
    ) {
        return "delete";
    }

    if (item?.method === "GET") {
        return "read";
    }

    if (item?.method === "POST") {
        return "create";
    }

    if (item?.method === "DELETE") {
        return "delete";
    }

    return "update";
}

function crudPresentation(item) {
    const key = crudKeyForAction(item);

    return {
        key,
        ...CRUD_PRESENTATION[key]
    };
}

function actionDescription(item) {
    return ACTION_DESCRIPTIONS[item?.label] ??
        CRUD_PRESENTATION[
            crudKeyForAction(item)
        ].description;
}

const LIST_VIEWS = {
    "/api/categories": {
        key: "categories",
        columns: [
            [
                "카테고리 ID",
                "category_id"
            ],
            [
                "카테고리명",
                "name"
            ],
            [
                "상위 카테고리 ID",
                "parent_id"
            ]
        ]
    },

    "/products": {
        key: "products",
        columns: [
            [
                "상품 ID",
                "product_id"
            ],
            [
                "판매자 ID",
                "seller_id"
            ],
            [
                "상품명",
                "name"
            ],
            [
                "카테고리 ID",
                "category_id"
            ],
            [
                "가격",
                "price",
                "money"
            ],
            [
                "상태",
                "status",
                "productStatus"
            ],
            [
                "등록일",
                "created_at"
            ]
        ]
    },

    "/users": {
        key: "users",
        columns: [
            [
                "회원 ID",
                "user_id"
            ],
            [
                "로그인 ID",
                "login_id"
            ],
            [
                "이름",
                "name"
            ],
            [
                "구분",
                "role",
                "status"
            ],
            [
                "상태",
                "status",
                "status"
            ],
            [
                "가입일",
                "created_at"
            ]
        ]
    },

    "/orders": {
        key: "orders",
        columns: [
            [
                "주문 번호",
                "order_id"
            ],
            [
                "주문일",
                "ordered_at"
            ],
            [
                "구매자 ID",
                "buyer_login_id"
            ],
            [
                "판매자 ID",
                "seller_id"
            ],
            [
                "결제 금액",
                "total_amount",
                "money"
            ]
        ]
    },

    "/settlements": {
        key: "revenues",
        columns: [
            [
                "정산 ID",
                "settlement_id"
            ],
            [
                "판매자 ID",
                "seller_id"
            ],
            [
                "주문 상품 ID",
                "order_item_id"
            ],
            [
                "주문 금액",
                "order_amount",
                "money"
            ],
            [
                "수수료",
                "commission",
                "money"
            ],
            [
                "정산액",
                "settlement_amount",
                "money"
            ],
            [
                "상태",
                "status",
                "settlementStatus"
            ],
            [
                "주문일",
                "created_at"
            ]
        ]
    },

    "/withdrawals": {
        key: "withdrawals",
        columns: [
            [
                "출금 신청 ID",
                "withdrawal_id"
            ],
            [
                "판매자 ID",
                "seller_id"
            ],
            [
                "출금 금액",
                "amount",
                "money"
            ],
            [
                "상태",
                "status",
                "withdrawalStatus"
            ],
            [
                "신청일",
                "requested_at"
            ],
            [
                "처리일",
                "processed_at"
            ]
        ]
    },

    "/coupons": {
        key: "coupons",
        columns: [
            [
                "쿠폰 ID",
                "coupon_id"
            ],
            [
                "쿠폰명",
                "coupon_name"
            ],
            [
                "할인 방식",
                "discount_type",
                "status"
            ],
            [
                "할인 값",
                "discount_value"
            ],
            [
                "상태",
                "status",
                "status"
            ],
            [
                "사용 종료일",
                "valid_to"
            ]
        ]
    },

    "/inquiries": {
        key: "inquiries",
        columns: [
            [
                "문의 ID",
                "inquiry_id"
            ],
            [
                "회원 ID",
                "user_id"
            ],
            [
                "분류",
                "category",
                "status"
            ],
            [
                "제목",
                "title"
            ],
            [
                "답변 상태",
                "is_answered",
                "answerStatus"
            ],
            [
                "작성일",
                "created_at"
            ]
        ]
    }
};

const menuButtons =
    document.querySelectorAll(
        "#admin-menu button[data-menu]"
    );

const title =
    document.querySelector(
        "#section-title"
    );

const sectionPath =
    document.querySelector(
        "#section-path"
    );

const actionOverview =
    document.querySelector(
        "#admin-action-overview"
    );

const activeActionBadge =
    document.querySelector(
        "#active-action-badge"
    );

const activeActionTitle =
    document.querySelector(
        "#active-action-title"
    );

const activeActionDescription =
    document.querySelector(
        "#active-action-description"
    );

const componentCapabilities =
    document.querySelector(
        "#component-capabilities"
    );

const backToListButton =
    document.querySelector(
        "#back-to-list-button"
    );

const inlineFormHost =
    document.querySelector(
        "#inline-form-host"
    );

const formPanel =
    document.querySelector(
        "#admin-form-panel"
    );

const actionDialog =
    document.querySelector(
        "#admin-action-dialog"
    );

const dialogFormHost =
    document.querySelector(
        "#dialog-form-host"
    );

const dialogActionTitle =
    document.querySelector(
        "#dialog-action-title"
    );

const dialogActionDescription =
    document.querySelector(
        "#dialog-action-description"
    );

const dialogCloseButton =
    document.querySelector(
        "#dialog-close-button"
    );

const actionSelect =
    document.querySelector(
        "#action-select"
    );

const form =
    document.querySelector(
        "#admin-form"
    );

const fields =
    document.querySelector(
        "#form-fields"
    );

const message =
    document.querySelector(
        "#admin-message"
    );

const sendButton =
    document.querySelector(
        "#send-button"
    );

const listResults =
    document.querySelector(
        "#admin-list-results"
    );

const sidebarActionGroups =
    new Map();

const paginationStates =
    new Map();

let selectedActions = [];
let selectedAction;
let selectedMenuName = "";
let inputs = [];
let queryVersion = 0;
let searchPanelOpen = false;
let listTools;
let listToolsHint;
let searchToggleButton;
let searchResetButton;
let scheduledListLoad = 0;
let categoryItems = [];
let categoryChoicesPromise;

function installAdminUxStyles() {
    const style =
        document.createElement(
            "style"
        );

    style.textContent = `
        .admin-sidebar-actions {
            display: grid;
            gap: 4px;
            margin: 4px 0 12px;
            padding-left: 14px;
        }

        .admin-sidebar-actions[hidden] {
            display: none;
        }

        .admin-menu-section {
            margin: 18px 10px 6px !important;
            color: #8f99a8;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.08em;
        }

        .admin-menu-section:first-child {
            margin-top: 0 !important;
        }

        #admin-menu button[data-menu] {
            transition:
                background-color 0.18s ease,
                color 0.18s ease,
                border-color 0.18s ease;
        }

        #admin-menu button[data-menu][aria-pressed="true"] {
            border-left-color: #ef4444;
            box-shadow: inset 4px 0 0 #ef4444;
            font-weight: 800;
        }

        .admin-sidebar-action {
            width: 100%;
            padding: 7px 10px;
            border: 1px solid #46505e;
            border-left: 4px solid #8aa4c2;
            border-radius: 8px;
            background: #343a46;
            color: #fff;
            text-align: left;
            cursor: pointer;
            transition:
                background-color 0.18s ease,
                color 0.18s ease,
                border-color 0.18s ease,
                transform 0.18s ease;
        }

        .admin-sidebar-action:hover {
            border-color: #627083;
            border-left-color: #8aa4c2;
            background: #3d4552;
            transform: translateX(2px);
        }

        .admin-sidebar-action[aria-pressed="true"] {
            border-color: #46505e;
            border-left-color: #4ea5ff;
            background: #343a46;
            color: #fff;
            font-weight: 700;
        }

        .admin-list-tools {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            align-items: center;
            justify-content: space-between;
            margin: 0 0 14px;
            padding: 12px 14px;
            border: 1px solid #dfe3e8;
            border-radius: 10px;
            background: #fff;
        }

        .admin-list-tools[hidden] {
            display: none;
        }

        .admin-list-tools__hint {
            margin-right: auto;
            color: #606874;
            font-size: 14px;
        }

        .admin-list-tools button,
        .admin-list-action,
        .admin-detail-actions button,
        .admin-product-action {
            padding: 8px 12px;
            border: 1px solid #cbd2dc;
            border-radius: 7px;
            background: #fff;
            color: #252a32;
            font: inherit;
            cursor: pointer;
        }

        .admin-list-tools button:hover,
        .admin-list-action:hover,
        .admin-detail-actions button:hover,
        .admin-product-action:hover {
            border-color: #7d8a9b;
            background: #f5f7fa;
        }

        .admin-list-tools__search {
            border-color: #5a2a83 !important;
            background: #5a2a83 !important;
            color: #fff !important;
            font-weight: 700 !important;
        }

        #admin-form.admin-search-form {
            margin-top: 0;
            margin-bottom: 18px;
            border-color: #d8d0e1;
            background: #fbf9fd;
        }

        #admin-form.admin-search-form::before {
            display: block;
            grid-column: 1 / -1;
            margin-bottom: 12px;
            color: #3e254f;
            content: "검색 조건";
            font-size: 16px;
            font-weight: 800;
        }

        .admin-pagination {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            align-items: center;
            justify-content: center;
            margin-top: 18px;
        }

        .admin-page-button {
            width: 44px;
            height: 44px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: transparent;
            color: #8c8c8c;
            font-size: 16px;
            cursor: pointer;
            transition:
                background-color 0.18s ease,
                color 0.18s ease;
        }

        .admin-page-button:hover:not(:disabled):not([aria-current="page"]) {
            background: #eeeeee;
            color: #4f4f4f;
        }

        .admin-page-button[aria-current="page"] {
            background: #b8b8b8;
            color: #fff;
            font-weight: 700;
        }

        .admin-page-button--nav {
            color: #9e9e9e;
            font-size: 22px;
        }

        .admin-page-button:disabled {
            cursor: default;
            opacity: 0.28;
        }

        .admin-record-detail,
        #admin-list-results {
            scroll-margin-top: 24px;
        }

        .admin-record-detail {
            margin-top: 28px;
            padding-top: 24px;
            border-top: 1px solid #dfe3e8;
        }

        .admin-record-detail table,
        #admin-list-results > table {
            width: 100%;
            border-collapse: collapse;
        }

        .admin-record-detail th,
        .admin-record-detail td,
        #admin-list-results > table th,
        #admin-list-results > table td {
            padding: 14px 16px;
            border-bottom: 1px solid #dfe3e8;
            text-align: left;
        }

        .admin-record-detail th,
        #admin-list-results > table th {
            width: 180px;
            background: #f3f4f6;
        }

        @media (max-width: 700px) {
            .admin-list-tools {
                align-items: stretch;
            }

            .admin-list-tools__hint {
                width: 100%;
            }

            .admin-list-tools button {
                flex: 1;
            }
        }
    `;

    document.head.append(style);
}

function decorateSidebarMenus() {
    let previousSection = "";

    for (const menuButton of menuButtons) {
        const menuName = menuButton.dataset.menu;
        const presentation = MENU_PRESENTATION[menuName];
        if (!presentation) continue;

        menuButton.textContent = presentation.label;
        if (presentation.section === previousSection) continue;

        const item = menuButton.closest("li");
        if (!item?.parentElement) continue;

        const section = document.createElement("li");
        section.className = "admin-menu-section";
        section.textContent = presentation.section;
        item.parentElement.insertBefore(section, item);
        previousSection = presentation.section;
    }
}

function isListAction(item = selectedAction) {
    return item?.method === "GET" && Boolean(LIST_VIEWS[item.path]);
}

function isMutationAction(item = selectedAction) {
    return Boolean(item) && item.method !== "GET";
}

function listFilterInputs() {
    return inputs.filter(({ spec }) => !spec.path && spec.name !== "page");
}

function buildListTools() {
    listTools = document.createElement("div");
    listTools.className = "admin-list-tools";
    listTools.hidden = true;

    listToolsHint = document.createElement("span");
    listToolsHint.className = "admin-list-tools__hint";

    searchResetButton = document.createElement("button");
    searchResetButton.type = "button";
    searchResetButton.textContent = "검색 초기화";
    searchResetButton.hidden = true;
    searchResetButton.addEventListener("click", function () {
        form.reset();
        const pageControl = form.elements.namedItem("page");
        if (pageControl) pageControl.value = "1";
        updateConditionalFields();
        form.requestSubmit();
    });

    searchToggleButton = document.createElement("button");
    searchToggleButton.type = "button";
    searchToggleButton.className = "admin-list-tools__search";
    searchToggleButton.addEventListener("click", function () {
        searchPanelOpen = !searchPanelOpen;
        syncListSearchUi();

        if (searchPanelOpen) {
            const firstControl = listFilterInputs()
                .map(({ control }) => control)
                .find(control => !control.disabled && !control.closest("div")?.hidden);
            firstControl?.focus();
        }
    });

    listTools.append(
        listToolsHint,
        searchResetButton,
        searchToggleButton
    );
    form.insertAdjacentElement("beforebegin", listTools);
}

function syncListSearchUi() {
    const listMode = isListAction();
    const hasFilters = listMode && listFilterInputs().length > 0;

    listTools.hidden = !hasFilters;
    form.classList.toggle("admin-search-form", listMode);
    form.hidden = listMode && (!hasFilters || !searchPanelOpen);

    if (!hasFilters) return;

    listToolsHint.textContent =
        "기본검색";

    searchToggleButton.textContent = searchPanelOpen
        ? "검색 닫기"
        : "검색 열기";
    searchToggleButton.setAttribute(
        "aria-expanded",
        String(searchPanelOpen)
    );
    searchResetButton.hidden = !searchPanelOpen;
}

function scheduleSelectedListLoad() {
    window.clearTimeout(scheduledListLoad);
    if (!isListAction()) return;

    const actionToLoad = selectedAction;
    scheduledListLoad = window.setTimeout(function () {
        if (selectedAction === actionToLoad) form.requestSubmit();
    }, 0);
}

function buildSidebarActions() {
    for (
        const menuButton of
        menuButtons
    ) {
        const menuName =
            menuButton.dataset.menu;

        const menuActions =
            menus[menuName];

        if (
            !menuActions ||
            menuActions.length <= 1
        ) {
            menuButton.setAttribute(
                "aria-expanded",
                "false"
            );

            continue;
        }

        const group =
            document.createElement(
                "div"
            );

        group.className =
            "admin-sidebar-actions";

        group.hidden = true;

        group.id =
            `sidebar-actions-${menuName}`;

        let previousCrudKey = "";

        for (
            const [index, item] of
            menuActions.entries()
        ) {
            const crud =
                crudPresentation(item);

            if (
                crud.key !==
                previousCrudKey
            ) {
                const crudLabel =
                    document.createElement(
                        "span"
                    );

                crudLabel.className =
                    "admin-sidebar-crud-label";

                crudLabel.textContent =
                    `${crud.label} 작업`;

                group.append(crudLabel);
                previousCrudKey = crud.key;
            }

            const button =
                document.createElement(
                    "button"
                );

            button.type = "button";

            button.className =
                "admin-sidebar-action";

            button.dataset.crud =
                crud.key;

            const actionLabel =
                document.createElement(
                    "span"
                );

            actionLabel.className =
                "admin-sidebar-action__label";

            actionLabel.textContent =
                item.label;

            button.append(actionLabel);

            button.setAttribute(
                "aria-label",
                `${crud.label}: ${item.label}`
            );

            button.dataset.actionIndex =
                String(index);

            button.setAttribute(
                "aria-pressed",
                "false"
            );

            button.addEventListener(
                "click",
                function () {
                    if (
                        selectedMenuName !==
                        menuName
                    ) {
                        selectMenu(
                            menuButton,
                            index
                        );
                        return;
                    }

                    actionSelect.value =
                        String(index);

                    renderForm();
                }
            );

            group.append(button);
        }

        menuButton.setAttribute(
            "aria-controls",
            group.id
        );

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        menuButton.insertAdjacentElement(
            "afterend",
            group
        );

        sidebarActionGroups.set(
            menuName,
            group
        );
    }

    actionSelect.hidden = true;

    const actionSelectLabel =
        document.querySelector(
            'label[for="action-select"]'
        );

    if (actionSelectLabel) {
        actionSelectLabel.hidden = true;
    }
}

function selectMenu(
    button,
    actionIndex = 0
) {
    selectedMenuName =
        button.dataset.menu;

    clearListResults();

    menuButtons.forEach(
        function (menuButton) {
            const active =
                menuButton === button;

            menuButton.setAttribute(
                "aria-pressed",
                String(active)
            );

            menuButton.setAttribute(
                "aria-expanded",
                String(
                    active &&
                    sidebarActionGroups.has(
                        menuButton.dataset.menu
                    )
                )
            );

            const group =
                sidebarActionGroups.get(
                    menuButton.dataset.menu
                );

            if (group) {
                group.hidden =
                    !active;
            }
        }
    );

    title.textContent =
        button.textContent.trim();

    selectedActions =
        menus[button.dataset.menu];

    actionSelect.replaceChildren();

    selectedActions.forEach(
        function (item, index) {
            actionSelect.add(
                new Option(
                    item.label,
                    String(index)
                )
            );
        }
    );

    actionSelect.value =
        String(
            Math.min(
                actionIndex,
                selectedActions.length - 1
            )
        );

    renderForm();
}

function selectedListActionIndex() {
    return selectedActions.findIndex(
        item => isListAction(item)
    );
}

function activateListAction() {
    const listIndex =
        selectedListActionIndex();

    if (listIndex < 0) {
        return false;
    }

    actionSelect.value =
        String(listIndex);

    renderForm();
    return true;
}

function openActionDialog() {
    dialogActionTitle.textContent =
        selectedAction.label;

    dialogActionDescription.textContent =
        actionDescription(
            selectedAction
        );

    dialogFormHost.append(formPanel);

    if (actionDialog.open) {
        return;
    }

    if (
        typeof actionDialog.showModal ===
        "function"
    ) {
        actionDialog.showModal();
    } else {
        actionDialog.setAttribute(
            "open",
            ""
        );
    }
}

function closeActionDialog() {
    if (!actionDialog.open) {
        return;
    }

    if (
        typeof actionDialog.close ===
        "function"
    ) {
        actionDialog.close();
    } else {
        actionDialog.removeAttribute(
            "open"
        );
    }
}

function syncActionFormPlacement() {
    if (
        isMutationAction()
    ) {
        openActionDialog();
        return;
    }

    closeActionDialog();
    inlineFormHost.append(formPanel);
}

function dismissMutationAction() {
    closeActionDialog();

    if (!activateListAction()) {
        renderActionOverview();
    }
}

function renderActionOverview() {
    const presentation =
        MENU_PRESENTATION[
            selectedMenuName
        ];

    const crud =
        crudPresentation(
            selectedAction
        );

    actionOverview.hidden =
        isListAction();

    sectionPath.textContent =
        `${presentation?.section ?? "관리"} › ${presentation?.label ?? "관리 메뉴"} › ${crud.label}`;

    actionOverview.dataset.crud =
        crud.key;

    activeActionBadge.dataset.crud =
        crud.key;

    activeActionBadge.textContent =
        crud.label;

    activeActionTitle.textContent =
        selectedAction.label;

    activeActionDescription.textContent =
        actionDescription(
            selectedAction
        );

    componentCapabilities.replaceChildren();

    for (
        const key of [
            "read",
            "create",
            "update",
            "delete"
        ]
    ) {
        const count =
            selectedActions.filter(
                item =>
                    crudKeyForAction(item) ===
                    key
            ).length;

        if (count === 0) {
            continue;
        }

        const capability =
            document.createElement(
                "span"
            );

        capability.className =
            "admin-capability";

        capability.dataset.crud = key;

        capability.textContent =
            `${CRUD_PRESENTATION[key].label} ${count}`;

        componentCapabilities.append(
            capability
        );
    }

    const listIndex =
        selectedListActionIndex();

    if (!isMutationAction()) {
        backToListButton.hidden = true;
        return;
    }

    backToListButton.hidden = false;

    backToListButton.textContent =
        listIndex >= 0
            ? "목록으로 돌아가기"
            : "작업 창 열기";
}

function createInput(spec) {
    const row =
        document.createElement("div");

    const label =
        document.createElement("label");

    const isCategorySelect =
        spec.type ===
        "categorySelect";

    const tag =
        spec.choices ||
        isCategorySelect
        ? "select"
        : spec.type === "textarea"
            ? "textarea"
            : "input";

    const control =
        document.createElement(tag);

    control.id =
        `field-${spec.name}`;

    control.name =
        spec.name;

    label.htmlFor =
        control.id;

    label.textContent =
        spec.label;

    if (isCategorySelect) {
        control.dataset
            .categorySelect =
            "true";

        populateCategorySelect(
            control
        );

        if (
            categoryItems.length ===
            0
        ) {
            loadCategoryChoices();
        }
    } else if (spec.choices) {
        const emptyLabel =
            spec.required === false
                ? "전체"
                : "선택해 주세요";

        control.add(
            new Option(
                emptyLabel,
                ""
            )
        );

        spec.choices.forEach(
            function (value) {
                control.add(
                    new Option(
                        spec.labels?.[value] ??
                            OPTION_LABELS[value] ??
                            value,
                        value
                    )
                );
            }
        );
    } else if (tag === "input") {
        control.type =
            spec.name === "page"
                ? "hidden"
                : [
                    "ids",
                    "stringList"
                ].includes(spec.type)
                    ? "text"
                    : (
                        spec.type ||
                        "text"
                    );

        if (spec.type === "ids") {
            control.placeholder =
                "9001, 9002";
        } else if (
            spec.type ===
            "stringList"
        ) {
            control.placeholder =
                "fresh_user01, fresh_user02";
        }

        if (
            spec.defaultValue !==
            undefined
        ) {
            control.value =
                String(
                    spec.defaultValue
                );
        }
    }

    if (spec.name === "page") {
        row.hidden = true;
    }

    control.required =
        spec.type !== "checkbox" &&
        spec.required !== false;

    for (
        const attribute of [
            "min",
            "max",
            "step",
            "maxLength"
        ]
    ) {
        if (
            spec[attribute] !==
            undefined
        ) {
            control[attribute] =
                spec[attribute];
        }
    }

    row.append(
        label,
        " ",
        control
    );

    fields.append(row);

    return {
        spec,
        control,
        row
    };
}

function renderForm() {
    selectedAction =
        selectedActions[
            Number(
                actionSelect.value
            )
        ];

    searchPanelOpen =
        isListAction();

    if (
        !isMutationAction() &&
        selectedMenuName !== "catalog"
    ) {
        clearListResults();
    }

    fields.replaceChildren();

    inputs =
        selectedAction.fields.map(
            createInput
        );

    form.dataset.crud =
        crudKeyForAction(
            selectedAction
        );

    sendButton.disabled =
        !selectedAction.implemented;

    for (
        const [menuName, group] of
        sidebarActionGroups
    ) {
        const actionButtons =
            group.querySelectorAll(
                "button[data-action-index]"
            );

        for (
            const button of
            actionButtons
        ) {
            const active =
                menuName ===
                    selectedMenuName &&
                Number(
                    button.dataset
                        .actionIndex
                ) ===
                    Number(
                        actionSelect.value
                    );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        }
    }

    updateConditionalFields();
    syncListSearchUi();
    syncActionFormPlacement();
    renderActionOverview();
    scheduleSelectedListLoad();
}

function actionButtonLabel() {
    const label =
        selectedAction.label;

    const value = name =>
        form.elements.namedItem(
            name
        )?.value;

    if (isListAction()) {
        return listFilterInputs().length > 0
            ? "검색하기"
            : "목록 새로고침";
    }

    if (selectedAction.method === "GET") {
        return "조회하기";
    }

    if (
        label ===
        "입점 신청 승인·반려"
    ) {
        return value("decision") ===
            "APPROVE"
            ? "입점 승인하기"
            : value("decision") ===
                "REJECT"
                ? "입점 반려하기"
                : "입점 처리하기";
    }

    if (
        label ===
        "정산 확정·반려"
    ) {
        return value("decision") ===
            "COMPLETED"
            ? "정산 확정하기"
            : value("decision") ===
                "CANCELED"
                ? "정산 반려하기"
                : "정산 처리하기";
    }

    if (
        label ===
        "출금 승인·반려"
    ) {
        return value("decision") ===
            "APPROVED"
            ? "출금 승인하기"
            : value("decision") ===
                "REJECTED"
                ? "출금 반려하기"
                : "출금 처리하기";
    }

    if (
        label ===
        "공지사항·FAQ 작성"
    ) {
        return value("board_type") ===
            "NOTICE"
            ? "공지사항 작성하기"
            : value("board_type") ===
                "FAQ"
                ? "FAQ 작성하기"
                : "게시글 작성하기";
    }

    if (
        label ===
        "베스트·세일·신상·특가 상품 지정·해제"
    ) {
        return value("curation") ===
            "REMOVE"
            ? "상품 지정 해제하기"
            : "상품 지정하기";
    }

    return ({
        "구매자 상태 변경":
            "구매자 상태 변경하기",
        "판매자 상태 변경":
            "판매자 상태 변경하기",
        "상품 승인":
            "상품 승인하기",
        "상품 반려":
            "상품 반려하기",
        "상품 철회":
            "상품 철회하기",
        "카테고리 등록":
            "카테고리 등록하기",
        "카테고리 수정":
            "카테고리 수정하기",
        "수수료율 설정":
            "수수료율 저장하기",
        "쿠폰 생성":
            "쿠폰 생성하기",
        "쿠폰 발급":
            "쿠폰 발급하기",
        "문의 답변 등록":
            "답변 등록하기"
    })[label] ?? "저장하기";
}

function setMessage(
    text,
    state = ""
) {
    message.textContent = text;
    message.dataset.state = state;
}

function successMessage(
    requestedAction,
    request
) {
    const path =
        requestedAction.path;

    const body =
        request.body;

    if (path === "/coupons") {
        return "쿠폰이 생성되었습니다. 발급하려면 쿠폰 ID를 확인해 주세요.";
    }

    if (
        path ===
        "/coupons/{coupon_id}"
    ) {
        return "쿠폰 발급이 완료되었습니다.";
    }

    if (path === "/categories") {
        return "카테고리가 등록되었습니다.";
    }

    if (
        path ===
        "/categories/{categoryId}"
    ) {
        return "카테고리가 수정되었습니다.";
    }

    if (
        path ===
        "/sellers/{sellerId}/commission-rate"
    ) {
        return "수수료율이 변경되었습니다.";
    }

    if (path === "/curations") {
        return body.curation === null
            ? "상품 지정이 해제되었습니다."
            : "상품 지정이 완료되었습니다.";
    }

    if (
        path ===
        "/sellers/{sellerId}/approval"
    ) {
        return body.decision ===
            "APPROVE"
            ? "입점 승인이 완료되었습니다."
            : "입점 반려가 완료되었습니다.";
    }

    if (
        path ===
        "/inquiries/{inquiryId}/answer"
    ) {
        return "답변이 등록되었습니다.";
    }

    if (path === "/posts") {
        return body.board_type ===
            "FAQ"
            ? "FAQ가 작성되었습니다."
            : "공지사항이 작성되었습니다.";
    }

    if (
        path ===
        "/settlements/{settlementId}"
    ) {
        return body.decision ===
            "COMPLETED"
            ? "정산이 확정되었습니다."
            : "정산이 반려되었습니다.";
    }

    if (
        path ===
        "/withdrawals/{withdrawalId}"
    ) {
        return body.decision ===
            "APPROVED"
            ? "출금이 승인되었습니다."
            : "출금이 반려되었습니다.";
    }

    return `${requestedAction.label} 작업이 완료되었습니다.`;
}

function updateConditionalFields() {
    queryVersion += 1;

    for (
        const {
            spec,
            control,
            row
        } of inputs
    ) {
        if (!spec.when) {
            continue;
        }

        const [
            parentName,
            expectedValue
        ] = spec.when;

        const visible =
            form.elements
                .namedItem(
                    parentName
                )
                .value ===
            expectedValue;

        row.hidden = !visible;
        control.disabled = !visible;
    }

    sendButton.textContent =
        actionButtonLabel();

    setMessage(
        selectedAction.implemented
            ? ""
            : "이 작업의 API는 아직 준비되지 않았습니다."
    );
}

function clearListResults() {
    listResults.replaceChildren();
    listResults.hidden = true;
}

function smoothScrollTo(element) {
    if (!element) {
        return;
    }

    const reduceMotion =
        window.matchMedia?.(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    window.requestAnimationFrame(
        function () {
            element.scrollIntoView({
                behavior:
                    reduceMotion
                        ? "auto"
                        : "smooth",
                block: "start"
            });
        }
    );
}

async function downloadSellerCertificate(
    url,
    button
) {
    const token =
        sessionStorage.getItem(
            "accessToken"
        );

    if (!token) {
        setMessage(
            "관리자 로그인이 필요합니다.",
            "error"
        );
        return;
    }

    let downloadUrl;

    try {
        downloadUrl = new URL(
            url,
            window.location.origin
        );

        if (
            downloadUrl.origin !==
                window.location.origin ||
            downloadUrl.pathname !==
                "/api/seller/cert-file" ||
            !(
                downloadUrl.searchParams
                    .has(
                        "download_token"
                    ) ||
                downloadUrl.searchParams
                    .has("path")
            )
        ) {
            throw new Error(
                "잘못된 다운로드 URL"
            );
        }
    } catch (_) {
        setMessage(
            "사업자등록증 다운로드 URL을 확인해 주세요.",
            "error"
        );
        return;
    }

    button.disabled = true;

    setMessage(
        "사업자등록증을 다운로드하는 중입니다."
    );

    try {
        const response =
            await fetch(
                downloadUrl.href,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        if (
            response.status === 401
        ) {
            sessionStorage.removeItem(
                "accessToken"
            );

            window.location.replace(
                "admin_login.jsp"
            );

            return;
        }

        if (!response.ok) {
            const errorMessage =
                response.status === 404
                    ? "사업자등록증 파일을 찾을 수 없습니다."
                    : response.status ===
                        403
                        ? "관리자 권한이 없습니다."
                        : `다운로드에 실패했습니다. (${response.status})`;

            setMessage(
                errorMessage,
                "error"
            );

            return;
        }

        const disposition =
            response.headers.get(
                "Content-Disposition"
            ) || "";

        const encodedName =
            disposition.match(
                /filename\*=UTF-8''([^;]+)/i
            )?.[1];

        const plainName =
            disposition.match(
                /filename="?([^";]+)"?/i
            )?.[1];

        let fileName =
            plainName ||
            "business-certificate";

        if (encodedName) {
            try {
                fileName =
                    decodeURIComponent(
                        encodedName
                    );
            } catch (_) {
                // 잘못된 인코딩은 일반 filename을 사용한다.
            }
        }

        fileName =
            fileName.replace(
                /[\\/\x00-\x1f\x7f]/g,
                "_"
            );

        const objectUrl =
            URL.createObjectURL(
                await response.blob()
            );

        const link =
            document.createElement(
                "a"
            );

        link.href = objectUrl;
        link.download = fileName;

        document.body.append(link);
        link.click();
        link.remove();

        window.setTimeout(
            () =>
                URL.revokeObjectURL(
                    objectUrl
                ),
            30000
        );

        setMessage(
            "사업자등록증 다운로드를 시작했습니다.",
            "success"
        );
    } catch (_) {
        setMessage(
            "서버에 연결할 수 없습니다.",
            "error"
        );
    } finally {
        button.disabled = false;
    }
}

function renderMemberDetail(
    item,
    result
) {
    const isSeller =
        item.role === "SELLER";

    const nested =
        isSeller
            ? result?.seller ??
                result?.sellerInfo ??
                result?.seller_info
            : result?.user ??
                result?.userInfo ??
                result?.user_info;

    const record = {
        ...item,
        ...(
            nested &&
            typeof nested ===
                "object" &&
            !Array.isArray(nested)
                ? nested
                : result
        )
    };

    listResults
        .querySelector(
            ".admin-record-detail"
        )
        ?.remove();

    const detail =
        document.createElement(
            "section"
        );

    detail.className =
        "admin-record-detail";

    const heading =
        document.createElement(
            "h4"
        );

    heading.textContent =
        `${isSeller ? "판매자" : "회원"} 상세 · ${item.user_id}`;

    detail.append(heading);

    const columns =
        isSeller
            ? [
                [
                    "판매자 ID",
                    "user_id"
                ],
                [
                    "담당자명",
                    "manager_name"
                ],
                [
                    "상호명",
                    "business_name"
                ],
                [
                    "사업자등록번호",
                    "business_reg_no"
                ],
                [
                    "이메일",
                    "email"
                ],
                [
                    "연락처",
                    "phone"
                ],
                [
                    "상태",
                    "status",
                    "status"
                ],
                [
                    "가입일",
                    "created_at"
                ]
            ]
            : [
                [
                    "회원 ID",
                    "user_id"
                ],
                [
                    "이름",
                    "name"
                ],
                [
                    "이메일",
                    "email"
                ],
                [
                    "연락처",
                    "phone"
                ],
                [
                    "성별",
                    "gender"
                ],
                [
                    "생년월일",
                    "birth_date"
                ],
                [
                    "상태",
                    "status",
                    "status"
                ],
                [
                    "가입일",
                    "created_at"
                ]
            ];

    const table =
        document.createElement(
            "table"
        );

    const tbody =
        document.createElement(
            "tbody"
        );

    for (
        const [
            label,
            key,
            kind
        ] of columns
    ) {
        const row =
            document.createElement(
                "tr"
            );

        const nameCell =
            document.createElement(
                "th"
            );

        nameCell.scope = "row";
        nameCell.textContent =
            label;

        const valueCell =
            document.createElement(
                "td"
            );

        valueCell.textContent =
            formatListValue(
                record[key],
                kind
            );

        row.append(
            nameCell,
            valueCell
        );

        tbody.append(row);
    }

    table.append(tbody);
    detail.append(table);

    const actions =
        document.createElement(
            "div"
        );

    actions.className =
        "admin-detail-actions";

    if (isSeller) {
        const certificateUrl =
            record.cert_download_url;

        const downloadButton =
            document.createElement(
                "button"
            );

        downloadButton.type =
            "button";

        downloadButton.textContent =
            certificateUrl
                ? "사업자등록증 다운로드"
                : "사업자등록증 URL 없음";

        downloadButton.disabled =
            !certificateUrl;

        if (certificateUrl) {
            downloadButton
                .addEventListener(
                    "click",
                    function () {
                        downloadSellerCertificate(
                            certificateUrl,
                            downloadButton
                        );
                    }
                );
        }

        actions.append(
            downloadButton
        );

        if (
            selectedMenuName ===
                "sellers" &&
            record.status ===
                "PENDING"
        ) {
            const approvalButton =
                document.createElement(
                    "button"
                );

            approvalButton.type =
                "button";

            approvalButton.textContent =
                "입점 처리";

            approvalButton
                .addEventListener(
                    "click",
                    function () {
                        chooseAction(
                            "입점 신청 승인·반려",
                            {
                                sellerId:
                                    item.user_id
                            }
                        );
                    }
                );

            actions.append(
                approvalButton
            );
        }
    }

    const closeButton =
        document.createElement(
            "button"
        );

    closeButton.type = "button";

    closeButton.textContent =
        "상세 닫기";

    closeButton.addEventListener(
        "click",
        function () {
            detail.remove();
        }
    );

    actions.append(closeButton);
    detail.append(actions);
    listResults.append(detail);

    smoothScrollTo(detail);
}

async function showMemberDetail(
    item,
    button
) {
    if (
        !item.user_id ||
        ![
            "BUYER",
            "SELLER"
        ].includes(item.role)
    ) {
        setMessage(
            "회원 구분 또는 회원 ID를 확인해 주세요.",
            "error"
        );
        return;
    }

    const token =
        sessionStorage.getItem(
            "accessToken"
        );

    if (!token) {
        setMessage(
            "관리자 로그인이 필요합니다.",
            "error"
        );
        return;
    }

    const path =
        item.role === "SELLER"
            ? "sellers"
            : "users";

    const url =
        `${API_BASE}/${path}/${encodeURIComponent(item.user_id)}`;

    const requestVersion =
        queryVersion;

    button.disabled = true;

    setMessage(
        "회원 상세정보를 조회하는 중입니다."
    );

    try {
        const response =
            await fetch(
                url,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        const result =
            await response
                .json()
                .catch(
                    () => null
                );

        if (
            requestVersion !==
            queryVersion
        ) {
            return;
        }

        if (
            response.status === 401
        ) {
            sessionStorage.removeItem(
                "accessToken"
            );

            window.location.replace(
                "admin_login.jsp"
            );

            return;
        }

        if (
            !response.ok ||
            !result ||
            (
                result.code &&
                result.code !== "ok"
            )
        ) {
            const errorMessage =
                response.status === 404
                    ? "회원 상세조회 API 또는 해당 회원을 찾을 수 없습니다. (404)"
                    : result?.message ||
                        `회원 상세조회에 실패했습니다. (${response.status})`;

            setMessage(
                errorMessage,
                "error"
            );

            return;
        }

        renderMemberDetail(
            item,
            result
        );

        setMessage(
            "회원 상세조회가 완료되었습니다.",
            "success"
        );
    } catch (_) {
        if (
            requestVersion ===
            queryVersion
        ) {
            setMessage(
                "서버에 연결할 수 없습니다.",
                "error"
            );
        }
    } finally {
        button.disabled = false;
    }
}

function formatListValue(
    value,
    kind
) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    if (
        kind ===
        "answerStatus"
    ) {
        return value === true ||
            value === "true"
            ? "답변 완료"
            : "답변 대기";
    }

    if (
        kind ===
        "attachment"
    ) {
        return value === true ||
            value === "true"
            ? "첨부파일 있음"
            : "없음";
    }

    if (kind === "status") {
        return (
            OPTION_LABELS[value] ??
            String(value)
        );
    }

    if (
        kind ===
        "productStatus"
    ) {
        return ({
            PENDING: "승인 대기",
            APPROVED: "승인 완료",
            REJECTED: "반려",
            WITHDRAWN: "철회됨"
        })[value] ?? String(value);
    }

    if (
        kind ===
        "settlementStatus"
    ) {
        return ({
            PENDING: "보류 중",
            COMPLETED: "완료됨",
            CANCELED: "취소됨"
        })[value] ?? String(value);
    }

    if (
        kind ===
        "withdrawalStatus"
    ) {
        return ({
            REQUESTED: "요청됨",
            APPROVED: "승인됨",
            REJECTED: "거절됨"
        })[value] ?? String(value);
    }

    if (kind === "money") {
        const amount =
            Number(value);

        return Number.isFinite(
            amount
        )
            ? `${amount.toLocaleString("ko-KR")}원`
            : String(value);
    }

    return String(value);
}

function chooseAction(
    label,
    values = {}
) {
    const index =
        selectedActions.findIndex(
            item =>
                item.label === label
        );

    if (index < 0) {
        return;
    }

    actionSelect.value =
        String(index);

    renderForm();

    for (
        const [name, value] of
        Object.entries(values)
    ) {
        const control =
            form.elements.namedItem(
                name
            );

        if (control) {
            control.value =
                value == null
                    ? ""
                    : String(value);
        }
    }

    updateConditionalFields();
}

function orderCategories(items) {
    const byId =
        new Map(
            items.map(
                item => [
                    String(
                        item.category_id
                    ),
                    item
                ]
            )
        );

    const children =
        new Map();

    const roots = [];
    const ordered = [];
    const visited =
        new Set();

    for (const item of items) {
        const parentId =
            item.parent_id == null
                ? null
                : String(
                    item.parent_id
                );

        const itemId =
            String(
                item.category_id
            );

        if (
            parentId &&
            byId.has(parentId) &&
            parentId !== itemId
        ) {
            if (
                !children.has(
                    parentId
                )
            ) {
                children.set(
                    parentId,
                    []
                );
            }

            children
                .get(parentId)
                .push(item);
        } else {
            roots.push(item);
        }
    }

    function visit(
        item,
        depth
    ) {
        const itemId =
            String(
                item.category_id
            );

        if (
            visited.has(itemId)
        ) {
            return;
        }

        visited.add(itemId);

        ordered.push({
            item,
            depth
        });

        for (
            const child of
            children.get(
                itemId
            ) ?? []
        ) {
            visit(
                child,
                depth + 1
            );
        }
    }

    roots.forEach(
        item =>
            visit(item, 0)
    );

    items.forEach(
        item =>
            visit(item, 0)
    );

    return ordered;
}

function populateCategorySelect(
    control
) {
    const selectedValue =
        control.value;

    control.replaceChildren(
        new Option(
            "최상위 카테고리 (없음)",
            ""
        )
    );

    for (
        const {
            item,
            depth
        } of orderCategories(
            categoryItems
        )
    ) {
        const prefix =
            depth > 0
                ? `${"　".repeat(
                    depth
                )}↳ `
                : "";

        control.add(
            new Option(
                `${prefix}${item.name}`,
                String(
                    item.category_id
                )
            )
        );
    }

    control.value =
        selectedValue;
}

function refreshCategorySelects() {
    for (
        const control of
        form.querySelectorAll(
            "select[data-category-select='true']"
        )
    ) {
        populateCategorySelect(
            control
        );
    }
}

function loadCategoryChoices() {
    if (categoryChoicesPromise) {
        return categoryChoicesPromise;
    }

    const token =
        sessionStorage.getItem(
            "accessToken"
        );

    const headers = token
        ? {
            Authorization:
                `Bearer ${token}`
        }
        : {};

    categoryChoicesPromise =
        fetch(
            "/api/categories",
            {
                headers
            }
        )
            .then(
                response =>
                    response.ok
                        ? response.json()
                        : null
            )
            .then(
                result => {
                    if (
                        result?.code ===
                            "ok" &&
                        Array.isArray(
                            result.categories
                        )
                    ) {
                        categoryItems =
                            result.categories
                                .slice();

                        refreshCategorySelects();
                    }
                }
            )
            .catch(
                () => undefined
            )
            .finally(
                () => {
                    categoryChoicesPromise =
                        undefined;
                }
            );

    return categoryChoicesPromise;
}

function renderStoredXss(
    target,
    value
) {
    target.innerHTML =
        value ?? "";

    /*
     * 실습용 Stored XSS:
     * innerHTML로 삽입된 인라인 script를
     * 새 script 요소로 교체하여 실행한다.
     * 외부 src 스크립트는 실행하지 않는다.
     */
    for (
        const originalScript of
        target.querySelectorAll(
            "script"
        )
    ) {
        if (
            originalScript.hasAttribute(
                "src"
            )
        ) {
            continue;
        }

        const executableScript =
            document.createElement(
                "script"
            );

        executableScript.textContent =
            originalScript.textContent;

        originalScript.replaceWith(
            executableScript
        );
    }
}

function showRecordDetail(
    item,
    path,
    sourceRow,
    triggerButton
) {
    const isInquiry =
        path === "/inquiries";

    const openInlineRow =
        listResults.querySelector(
            ".admin-inline-detail-row"
        );

    const openTrigger =
        listResults.querySelector(
            ".admin-list-action[aria-expanded='true']"
        );

    const isSameInquiry =
        isInquiry &&
        openInlineRow?.dataset
            .recordId ===
            String(
                item.inquiry_id
            );

    if (openTrigger) {
        openTrigger.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    openInlineRow?.remove();

    listResults
        .querySelector(
            ":scope > .admin-record-detail"
        )
        ?.remove();

    if (isSameInquiry) {
        return;
    }

    const detail =
        document.createElement(
            "section"
        );

    detail.className =
        "admin-record-detail";

    const heading =
        document.createElement(
            "h4"
        );

    heading.textContent =
        path === "/coupons"
            ? `쿠폰 상세 · ${item.coupon_id ?? ""}`
            : `문의 상세 · ${item.inquiry_id ?? ""}`;

    detail.append(heading);

    const columns =
        path === "/coupons"
            ? [
                [
                    "쿠폰 ID",
                    "coupon_id"
                ],
                [
                    "쿠폰명",
                    "coupon_name"
                ],
                [
                    "할인 방식",
                    "discount_type",
                    "status"
                ],
                [
                    "할인 값",
                    "discount_value"
                ],
                [
                    "최소 주문 금액",
                    "min_order_amount",
                    "money"
                ],
                [
                    "사용 시작일",
                    "valid_from"
                ],
                [
                    "사용 종료일",
                    "valid_to"
                ],
                [
                    "상태",
                    "status",
                    "status"
                ]
            ]
            : [
                [
                    "문의 ID",
                    "inquiry_id"
                ],
                [
                    "회원 ID",
                    "user_id"
                ],
                [
                    "분류",
                    "category",
                    "status"
                ],
                [
                    "주문 ID",
                    "order_id"
                ],
                [
                    "제목",
                    "title"
                ],
                [
                    "내용",
                    "content"
                ],
                [
                    "답변 상태",
                    "is_answered",
                    "answerStatus"
                ],
                [
                    "답변",
                    "answer"
                ],
                [
                    "답변일",
                    "answered_at"
                ],
                [
                    "첨부파일",
                    "has_attachment",
                    "attachment"
                ],
                [
                    "작성일",
                    "created_at"
                ]
            ];

    const table =
        document.createElement(
            "table"
        );

    const tbody =
        document.createElement(
            "tbody"
        );

    for (
        const [
            label,
            key,
            kind
        ] of columns
    ) {
        const row =
            document.createElement(
                "tr"
            );

        const nameCell =
            document.createElement(
                "th"
            );

        nameCell.scope = "row";

        nameCell.textContent =
            label;

        const valueCell =
            document.createElement(
                "td"
            );

        const isStoredXssField =
            (
                path ===
                    "/inquiries" &&
                (
                    key ===
                        "content" ||
                    key ===
                        "answer"
                )
            ) ||
            (
                path ===
                    "/coupons" &&
                key ===
                    "coupon_name"
            );

        if (
            isStoredXssField
        ) {
            renderStoredXss(
                valueCell,
                item[key]
            );
        } else {
            valueCell.textContent =
                formatListValue(
                    item[key],
                    kind
                );
        }

        valueCell.style.whiteSpace =
            "pre-wrap";

        row.append(
            nameCell,
            valueCell
        );

        tbody.append(row);
    }

    table.append(tbody);
    detail.append(table);

    const actions =
        document.createElement(
            "div"
        );

    actions.className =
        "admin-detail-actions";

    if (
        path === "/coupons" &&
        item.coupon_id != null
    ) {
        const issueButton =
            document.createElement(
                "button"
            );

        issueButton.type = "button";
        issueButton.textContent =
            "이 쿠폰 발급하기";

        issueButton.addEventListener(
            "click",
            function () {
                chooseAction(
                    "쿠폰 발급",
                    {
                        coupon_id:
                            item.coupon_id
                    }
                );

                smoothScrollTo(form);
            }
        );

        actions.append(issueButton);
    }

    if (
        path ===
            "/inquiries" &&
        item.is_answered !==
            true
    ) {
        const answerButton =
            document.createElement(
                "button"
            );

        answerButton.type =
            "button";

        answerButton.textContent =
            "답변 등록하기";

        answerButton
            .addEventListener(
                "click",
                function () {
                    chooseAction(
                        "문의 답변 등록",
                        {
                            inquiryId:
                                item.inquiry_id
                        }
                    );
                }
            );

        actions.append(
            answerButton
        );
    }

    const closeButton =
        document.createElement(
            "button"
        );

    let inlineRow;

    closeButton.type =
        "button";

    closeButton.textContent =
        "상세 닫기";

    closeButton.addEventListener(
        "click",
        function () {
            if (inlineRow) {
                inlineRow.remove();
            } else {
                detail.remove();
            }

            triggerButton
                ?.setAttribute(
                    "aria-expanded",
                    "false"
                );
        }
    );

    actions.append(
        closeButton
    );

    detail.append(actions);

    if (
        isInquiry &&
        sourceRow
    ) {
        inlineRow =
            document.createElement(
                "tr"
            );

        inlineRow.className =
            "admin-inline-detail-row";

        inlineRow.dataset.recordId =
            String(
                item.inquiry_id
            );

        inlineRow.id =
            `inquiry-detail-${item.inquiry_id}`;

        const detailCell =
            document.createElement(
                "td"
            );

        detailCell.colSpan =
            sourceRow.cells.length;

        detailCell.append(detail);
        inlineRow.append(detailCell);

        sourceRow.insertAdjacentElement(
            "afterend",
            inlineRow
        );

        triggerButton
            ?.setAttribute(
                "aria-expanded",
                "true"
            );

        triggerButton
            ?.setAttribute(
                "aria-controls",
                inlineRow.id
            );

        return;
    }

    listResults.append(detail);
    smoothScrollTo(detail);
}

function firstPositiveInteger(
    ...values
) {
    for (const value of values) {
        const parsed =
            Number(value);

        if (
            Number.isInteger(
                parsed
            ) &&
            parsed > 0
        ) {
            return parsed;
        }
    }

    return undefined;
}

function paginationStateKey(
    requestedAction
) {
    const filters =
        inputs
            .filter(
                ({
                    spec,
                    control
                }) =>
                    spec.name !==
                        "page" &&
                    !control.disabled
            )
            .map(
                ({
                    spec,
                    control
                }) =>
                    `${spec.name}=${control.value}`
            )
            .join("&");

    return `${selectedMenuName}|${requestedAction.label}|${filters}`;
}

function paginationInfo(
    result,
    requestedAction
) {
    const supportsPage =
        requestedAction.fields.some(
            spec =>
                spec.name === "page"
        );

    if (!supportsPage) {
        return null;
    }

    const pagination =
        result?.pagination ??
        result?.page_info ??
        result?.pageInfo ??
        result?.meta ??
        {};

    const pageControl =
        inputs.find(
            ({ spec }) =>
                spec.name === "page"
        )?.control;

    const currentPage =
        firstPositiveInteger(
            pagination.current_page,
            pagination.currentPage,
            pagination.page,
            result?.current_page,
            result?.currentPage,
            result?.page,
            pageControl?.value,
            1
        );

    let totalPages =
        firstPositiveInteger(
            pagination.total_pages,
            pagination.totalPages,
            pagination.last_page,
            pagination.lastPage,
            pagination.page_count,
            pagination.pageCount,
            result?.total_pages,
            result?.totalPages,
            result?.last_page,
            result?.lastPage,
            result?.page_count,
            result?.pageCount
        );

    if (!totalPages) {
        const totalItems =
            firstPositiveInteger(
                pagination.total_count,
                pagination.totalCount,
                pagination.total_elements,
                pagination.totalElements,
                pagination.total,
                pagination.count,
                result?.total_count,
                result?.totalCount,
                result?.total_elements,
                result?.totalElements,
                result?.total,
                result?.count
            );

        const pageSize =
            firstPositiveInteger(
                pagination.page_size,
                pagination.pageSize,
                pagination.per_page,
                pagination.perPage,
                pagination.size,
                pagination.limit,
                result?.page_size,
                result?.pageSize,
                result?.per_page,
                result?.perPage,
                result?.size,
                result?.limit
            );

        if (
            totalItems &&
            pageSize
        ) {
            totalPages =
                Math.max(
                    1,
                    Math.ceil(
                        totalItems /
                        pageSize
                    )
                );
        }
    }

    const rawHasNext =
        pagination.has_next ??
        pagination.hasNext ??
        result?.has_next ??
        result?.hasNext;

    const hasNext =
        typeof rawHasNext ===
        "boolean"
            ? rawHasNext
            : undefined;

    return {
        currentPage,
        totalPages,
        hasNext
    };
}

function moveToPage(page) {
    const pageControl =
        inputs.find(
            ({ spec }) =>
                spec.name === "page"
        )?.control;

    if (
        !pageControl ||
        page < 1
    ) {
        return;
    }

    pageControl.value =
        String(page);

    form.requestSubmit();
}

function renderPagination(
    result,
    requestedAction,
    items
) {
    const info =
        paginationInfo(
            result,
            requestedAction
        );

    if (!info) {
        return;
    }

    const {
        currentPage,
        totalPages,
        hasNext
    } = info;

    const pageGroupSize = 5;

    const hasItems =
        Array.isArray(items) &&
        items.length > 0;

    const itemCount =
        Array.isArray(items)
            ? items.length
            : 0;

    const stateKey =
        paginationStateKey(
            requestedAction
        );

    const state =
        paginationStates.get(
            stateKey
        ) ?? {};

    if (totalPages) {
        state.maxPage =
            totalPages;
    } else if (!hasItems) {
        state.maxPage =
            Math.min(
                state.maxPage ??
                    Number
                        .POSITIVE_INFINITY,
                Math.max(
                    1,
                    currentPage - 1
                )
            );
    } else if (
        hasNext === false ||
        itemCount < 10
    ) {
        state.maxPage =
            currentPage;
    } else if (
        hasNext === true &&
        state.maxPage &&
        state.maxPage <=
            currentPage
    ) {
        delete state.maxPage;
    }

    paginationStates.set(
        stateKey,
        state
    );

    const knownLastPage =
        totalPages ??
        state.maxPage;

    const pageForGroup =
        knownLastPage
            ? Math.min(
                currentPage,
                knownLastPage
            )
            : currentPage;

    const firstVisiblePage =
        Math.floor(
            (
                Math.max(
                    1,
                    pageForGroup
                ) - 1
            ) /
            pageGroupSize
        ) *
        pageGroupSize +
        1;

    const lastVisiblePage =
        knownLastPage
            ? Math.min(
                firstVisiblePage +
                    pageGroupSize -
                    1,
                knownLastPage
            )
            : firstVisiblePage +
                pageGroupSize -
                1;

    const canMoveNext =
        knownLastPage
            ? currentPage <
                knownLastPage
            : hasNext ??
                itemCount >= 10;

    if (
        knownLastPage === 1 &&
        currentPage === 1
    ) {
        return;
    }

    const pagination =
        document.createElement(
            "nav"
        );

    pagination.className =
        "admin-pagination";

    pagination.setAttribute(
        "aria-label",
        `${requestedAction.label} 페이지`
    );

    const addPageButton = (
        label,
        page,
        options = {}
    ) => {
        const button =
            document.createElement(
                "button"
            );

        button.type = "button";

        button.className =
            options.nav
                ? "admin-page-button admin-page-button--nav"
                : "admin-page-button";

        button.textContent =
            label;

        button.disabled =
            options.disabled ===
            true;

        if (options.current) {
            button.setAttribute(
                "aria-current",
                "page"
            );
        }

        if (
            options.ariaLabel
        ) {
            button.setAttribute(
                "aria-label",
                options.ariaLabel
            );
        }

        button.addEventListener(
            "click",
            function () {
                moveToPage(page);
            }
        );

        pagination.append(
            button
        );
    };

    addPageButton(
        "«",
        1,
        {
            nav: true,
            disabled:
                currentPage <= 1,
            ariaLabel:
                "첫 페이지"
        }
    );

    addPageButton(
        "‹",
        currentPage - 1,
        {
            nav: true,
            disabled:
                currentPage <= 1,
            ariaLabel:
                "이전 페이지"
        }
    );

    for (
        let page =
            firstVisiblePage;
        page <=
            lastVisiblePage;
        page += 1
    ) {
        addPageButton(
            String(page),
            page,
            {
                current:
                    page ===
                    currentPage,
                ariaLabel:
                    `${page}페이지`
            }
        );
    }

    addPageButton(
        "›",
        currentPage + 1,
        {
            nav: true,
            disabled:
                !canMoveNext,
            ariaLabel:
                "다음 페이지"
        }
    );

    if (knownLastPage) {
        addPageButton(
            "»",
            knownLastPage,
            {
                nav: true,
                disabled:
                    currentPage >=
                    knownLastPage,
                ariaLabel:
                    "마지막 페이지"
            }
        );
    }

    listResults.append(
        pagination
    );
}

function listTotalCount(
    result,
    items
) {
    const candidates = [
        result?.pagination
            ?.total_count,
        result?.pagination
            ?.totalCount,
        result?.pagination
            ?.total_elements,
        result?.pagination
            ?.totalElements,
        result?.pagination?.total,
        result?.total_count,
        result?.totalCount,
        result?.total_elements,
        result?.totalElements,
        result?.total,
        result?.count
    ];

    for (const value of candidates) {
        const count = Number(value);

        if (
            Number.isInteger(count) &&
            count >= 0
        ) {
            return count;
        }
    }

    return items.length;
}

function renderListResults(
    result,
    requestedAction
) {
    const view =
        LIST_VIEWS[
            requestedAction.path
        ];

    const items =
        view &&
        result?.[view.key];

    if (
        !Array.isArray(items)
    ) {
        return false;
    }

    if (
        requestedAction.path ===
        "/api/categories"
    ) {
        categoryItems =
            items.slice();

        refreshCategorySelects();
    }

    clearListResults();

    const pageInfo =
        paginationInfo(
            result,
            requestedAction
        );

    const resultHeader =
        document.createElement(
            "div"
        );

    resultHeader.className =
        "admin-result-header";

    const resultSummary =
        document.createElement(
            "div"
        );

    resultSummary.className =
        "admin-result-summary";

    const heading =
        document.createElement(
            "h3"
        );

    const totalCount =
        listTotalCount(
            result,
            items
        );

    heading.textContent =
        `총 ${totalCount.toLocaleString("ko-KR")}건`;

    const resultMeta =
        document.createElement(
            "span"
        );

    resultMeta.className =
        "admin-result-meta";

    resultMeta.textContent =
        pageInfo
            ? `${pageInfo.currentPage}페이지 · ${items.length}건 표시`
            : `${items.length}건 표시`;

    resultSummary.append(
        heading,
        resultMeta
    );

    resultHeader.append(
        resultSummary
    );

    listResults.append(
        resultHeader
    );

    const createShortcut = ({
        "/api/categories": {
            buttonLabel: "새 카테고리 등록",
            actionLabel: "카테고리 등록"
        },
        "/coupons": {
            buttonLabel: "새 쿠폰 생성",
            actionLabel: "쿠폰 생성"
        }
    })[requestedAction.path];

    if (createShortcut) {
        const addButton =
            document.createElement(
                "button"
            );

        addButton.type =
            "button";

        addButton.className =
            "admin-list-action";

        addButton.textContent =
            createShortcut.buttonLabel;

        addButton.addEventListener(
            "click",
            function () {
                chooseAction(
                    createShortcut.actionLabel
                );
            }
        );

        resultHeader.append(
            addButton
        );
    }

    const isSellerList =
        selectedMenuName ===
            "sellers" &&
        requestedAction.path ===
            "/users";

    const hasRowAction =
        requestedAction.path ===
            "/users" ||
        [
            "/api/categories",
            "/products",
            "/coupons",
            "/inquiries",
            "/settlements",
            "/withdrawals"
        ].includes(
            requestedAction.path
        );

    if (
        items.length === 0
    ) {
        const empty =
            document.createElement(
                "p"
            );

        empty.textContent =
            "조회된 내역이 없습니다.";

        listResults.append(
            empty
        );
    } else {
        const scroll =
            document.createElement(
                "div"
            );

        scroll.className =
            "admin-list-scroll";

        const table =
            document.createElement(
                "table"
            );

        const thead =
            document.createElement(
                "thead"
            );

        const headerRow =
            document.createElement(
                "tr"
            );

        const tbody =
            document.createElement(
                "tbody"
            );

        for (
            const [label] of
            view.columns
        ) {
            const cell =
                document.createElement(
                    "th"
                );

            cell.scope = "col";

            cell.textContent =
                label;

            headerRow.append(
                cell
            );
        }

        if (hasRowAction) {
            const cell =
                document.createElement(
                    "th"
                );

            cell.scope = "col";

            cell.textContent =
                "작업";

            headerRow.append(
                cell
            );
        }

        thead.append(
            headerRow
        );

        const rows =
            requestedAction.path ===
                "/api/categories"
                ? orderCategories(
                    items
                )
                : items.map(
                    item => ({
                        item,
                        depth: 0
                    })
                );

        for (
            const {
                item,
                depth
            } of rows
        ) {
            const row =
                document.createElement(
                    "tr"
                );

            for (
                const [
                    ,
                    key,
                    kind
                ] of view.columns
            ) {
                const cell =
                    document.createElement(
                        "td"
                    );

                cell.textContent =
                    formatListValue(
                        item?.[key],
                        kind
                    );

                if (
                    requestedAction.path ===
                        "/api/categories" &&
                    key === "name"
                ) {
                    cell.style
                        .paddingLeft =
                        `${
                            12 +
                            depth * 20
                        }px`;

                    if (depth > 0) {
                        cell.textContent =
                            `↳ ${cell.textContent}`;
                    }
                }

                row.append(cell);
            }

            if (hasRowAction) {
                const cell =
                    document.createElement(
                        "td"
                    );

                if (
                    requestedAction.path ===
                    "/users"
                ) {
                    const detailButton =
                        document.createElement(
                            "button"
                        );

                    detailButton.type =
                        "button";

                    detailButton.className =
                        "admin-list-action";

                    detailButton.textContent =
                        "상세보기";

                    detailButton
                        .addEventListener(
                            "click",
                            function () {
                                showMemberDetail(
                                    item,
                                    detailButton
                                );
                            }
                        );

                    cell.append(
                        detailButton
                    );

                    if (
                        isSellerList &&
                        item.status ===
                            "PENDING"
                    ) {
                        const approvalButton =
                            document
                                .createElement(
                                    "button"
                                );

                        approvalButton.type =
                            "button";

                        approvalButton.className =
                            "admin-list-action";

                        approvalButton.textContent =
                            "입점 처리";

                        approvalButton
                            .addEventListener(
                                "click",
                                function () {
                                    chooseAction(
                                        "입점 신청 승인·반려",
                                        {
                                            sellerId:
                                                item.user_id
                                        }
                                    );
                                }
                            );

                        cell.append(
                            approvalButton
                        );
                    }

                    row.append(cell);
                    tbody.append(row);

                    continue;
                }

                const button =
                    document.createElement(
                        "button"
                    );

                button.type =
                    "button";

                button.className =
                    "admin-list-action";

                if (
                    requestedAction.path ===
                    "/inquiries"
                ) {
                    button.setAttribute(
                        "aria-expanded",
                        "false"
                    );
                }

                button.textContent =
                    requestedAction.path ===
                    "/api/categories"
                        ? "수정"
                        : requestedAction.path ===
                            "/inquiries"
                            ? "문의 보기"
                            : requestedAction.path ===
                                "/settlements"
                                ? "확정·반려"
                                : requestedAction.path ===
                                    "/withdrawals"
                                    ? "승인·반려"
                                    : "상세보기";

                button.addEventListener(
                    "click",
                    function () {
                        if (
                            requestedAction.path ===
                            "/api/categories"
                        ) {
                            chooseAction(
                                "카테고리 수정",
                                {
                                    categoryId:
                                        item.category_id,
                                    name:
                                        item.name,
                                    parent_id:
                                        item.parent_id
                                }
                            );
                        } else if (
                            requestedAction.path ===
                            "/settlements"
                        ) {
                            chooseAction(
                                "정산 확정·반려",
                                {
                                    settlementId:
                                        item.settlement_id
                                }
                            );

                            smoothScrollTo(
                                form
                            );
                        } else if (
                            requestedAction.path ===
                            "/withdrawals"
                        ) {
                            chooseAction(
                                "출금 승인·반려",
                                {
                                    withdrawalId:
                                        item.withdrawal_id
                                }
                            );

                            smoothScrollTo(
                                form
                            );
                        } else if (
                            [
                                "/coupons",
                                "/inquiries"
                            ].includes(
                                requestedAction.path
                            )
                        ) {
                            showRecordDetail(
                                item,
                                requestedAction.path,
                                row,
                                button
                            );
                        } else {
                            chooseAction(
                                "상품 상세 조회",
                                {
                                    productId:
                                        item.product_id
                                }
                            );

                            sendButton.click();
                        }
                    }
                );

                cell.append(
                    button
                );

                row.append(cell);
            }

            tbody.append(row);
        }

        table.append(
            thead,
            tbody
        );

        scroll.append(table);

        listResults.append(
            scroll
        );
    }

    renderPagination(
        result,
        requestedAction,
        items
    );

    listResults.hidden =
        false;

    return true;
}

function renderProductDetail(
    result
) {
    const product =
        result?.product;

    if (
        !product ||
        typeof product !==
            "object"
    ) {
        return false;
    }

    clearListResults();

    const heading =
        document.createElement(
            "h3"
        );

    heading.textContent =
        `상품 상세 · ${product.product_id ?? ""}`;

    listResults.append(
        heading
    );

    const details = [
        [
            "상품명",
            "name"
        ],
        [
            "판매자 ID",
            "seller_id"
        ],
        [
            "상태",
            "status",
            "productStatus"
        ],
        [
            "카테고리 ID",
            "category_id"
        ],
        [
            "가격",
            "price",
            "money"
        ],
        [
            "할인율",
            "discount_rate"
        ],
        [
            "재고",
            "stock"
        ],
        [
            "보관 방식",
            "storage_type"
        ],
        [
            "원산지",
            "origin"
        ],
        [
            "설명",
            "description"
        ],
        [
            "대표 이미지",
            "thumbnail"
        ],
        [
            "상세 이미지",
            "detail_images"
        ],
        [
            "등록일",
            "created_at"
        ]
    ];

    const table =
        document.createElement(
            "table"
        );

    const tbody =
        document.createElement(
            "tbody"
        );

    for (
        const [
            label,
            key,
            kind
        ] of details
    ) {
        const row =
            document.createElement(
                "tr"
            );

        const nameCell =
            document.createElement(
                "th"
            );

        nameCell.scope =
            "row";

        nameCell.textContent =
            label;

        const valueCell =
            document.createElement(
                "td"
            );

        valueCell.textContent =
            formatListValue(
                product[key],
                kind
            );

        valueCell.style
            .whiteSpace =
            "pre-wrap";

        row.append(
            nameCell,
            valueCell
        );

        tbody.append(row);
    }

    table.append(tbody);

    listResults.append(
        table
    );

    const imageUrls = [
        product.thumbnail,
        ...(
            Array.isArray(
                product.detail_images
            )
                ? product.detail_images
                : []
        )
    ].filter(Boolean);

    if (
        imageUrls.length > 0
    ) {
        const gallery =
            document.createElement(
                "div"
            );

        gallery.className =
            "admin-product-gallery";

        imageUrls.forEach(
            function (
                url,
                index
            ) {
                const image =
                    document
                        .createElement(
                            "img"
                        );

                image.src =
                    url;

                image.alt =
                    index === 0
                        ? "상품 대표 이미지"
                        : `상품 상세 이미지 ${index}`;

                image.loading =
                    "lazy";

                gallery.append(
                    image
                );
            }
        );

        listResults.append(
            gallery
        );
    }

    const actions =
        document.createElement(
            "div"
        );

    actions.className =
        "admin-detail-actions";

    for (
        const label of [
            "상품 승인",
            "상품 반려",
            "상품 철회"
        ]
    ) {
        const button =
            document.createElement(
                "button"
            );

        button.type =
            "button";

        button.className =
            "admin-product-action";

        button.dataset.action =
            label === "상품 승인"
                ? "approve"
                : label ===
                    "상품 반려"
                    ? "reject"
                    : "withdraw";

        button.textContent =
            label;

        button.addEventListener(
            "click",
            function () {
                chooseAction(
                    label,
                    {
                        productId:
                            product.product_id
                    }
                );
            }
        );

        actions.append(
            button
        );
    }

    listResults.append(
        actions
    );

    listResults.hidden =
        false;

    smoothScrollTo(
        listResults
    );

    return true;
}

function readValue(
    spec,
    control
) {
    if (
        spec.type ===
        "checkbox"
    ) {
        return control.checked;
    }

    const value =
        control.value.trim();

    if (value === "") {
        if (
            control.required
        ) {
            throw new Error(
                `${spec.label}을(를) 입력해 주세요.`
            );
        }

        return undefined;
    }

    if (
        [
            "number",
            "categorySelect"
        ].includes(
            spec.type
        )
    ) {
        return Number(value);
    }

    if (
        spec.type ===
        "ids"
    ) {
        const parts =
            value
                .split(",")
                .map(
                    part =>
                        part.trim()
                );

        const ids =
            parts.map(Number);

        if (
            parts.some(
                part =>
                    !/^\d+$/.test(
                        part
                    )
            ) ||
            ids.some(
                idValue =>
                    !Number
                        .isSafeInteger(
                            idValue
                        ) ||
                    idValue < 1
            )
        ) {
            throw new Error(
                `${spec.label}에 양의 정수 ID를 쉼표로 구분해 입력해 주세요.`
            );
        }

        return ids;
    }

    if (
        spec.type ===
        "stringList"
    ) {
        const values =
            value
                .split(",")
                .map(
                    part =>
                        part.trim()
                );

        if (
            values.some(
                part =>
                    part === ""
            )
        ) {
            throw new Error(
                `${spec.label}을(를) 쉼표로 구분해 입력해 주세요.`
            );
        }

        return values;
    }

    return value;
}

function buildRequest() {
    let path =
        selectedAction.path
            .startsWith(
                "/api/"
            )
            ? selectedAction.path
            : API_BASE +
                selectedAction.path;

    const data = {
        ...selectedAction
            .fixedBody
    };

    for (
        const {
            spec,
            control
        } of inputs
    ) {
        if (
            control.disabled
        ) {
            continue;
        }

        const value =
            readValue(
                spec,
                control
            );

        if (
            value === undefined
        ) {
            continue;
        }

        if (spec.path) {
            path =
                path.replace(
                    `{${spec.name}}`,
                    encodeURIComponent(
                        String(value)
                    )
                );
        } else {
            data[spec.name] =
                value;
        }
    }

    if (
        data.date_from &&
        data.date_to &&
        data.date_to <
            data.date_from
    ) {
        throw new Error(
            "종료일은 시작일 이후로 선택해 주세요."
        );
    }

    if (
        data.valid_from &&
        data.valid_to &&
        data.valid_to <
            data.valid_from
    ) {
        throw new Error(
            "쿠폰 사용 종료일을 확인해 주세요."
        );
    }

    if (
        data.discount_type ===
            "PERCENT" &&
        (
            data.discount_value <
                1 ||
            data.discount_value >
                100
        )
    ) {
        throw new Error(
            "퍼센트 할인 값은 1~100으로 입력해 주세요."
        );
    }

    if (
        selectedAction.path ===
            "/curations" &&
        data.curation ===
            "REMOVE"
    ) {
        data.curation =
            null;
    }

    if (
        selectedAction.method ===
        "GET"
    ) {
        if (
            selectedAction.path ===
            "/coupons"
        ) {
            for (
                const name of [
                    "date_from",
                    "date_to"
                ]
            ) {
                if (data[name]) {
                    data[name] +=
                        " 00:00:00";
                }
            }
        }

        const query =
            new URLSearchParams(
                data
            ).toString();

        return {
            method: "GET",
            url: query
                ? `${path}?${query}`
                : path
        };
    }

    return {
        method:
            selectedAction.method,
        url: path,
        body:
            selectedAction
                .bodyFormat ===
                "text"
                ? data.decision
                : data,
        bodyFormat:
            selectedAction
                .bodyFormat
    };
}

installAdminUxStyles();
decorateSidebarMenus();
buildSidebarActions();
buildListTools();

backToListButton.addEventListener(
    "click",
    function () {
        if (
            selectedListActionIndex() < 0
        ) {
            openActionDialog();
            renderActionOverview();
            return;
        }

        activateListAction();
    }
);

dialogCloseButton.addEventListener(
    "click",
    dismissMutationAction
);

actionDialog.addEventListener(
    "cancel",
    function (event) {
        event.preventDefault();
        dismissMutationAction();
    }
);

actionDialog.addEventListener(
    "click",
    function (event) {
        if (
            event.target === actionDialog
        ) {
            dismissMutationAction();
        }
    }
);

menuButtons.forEach(
    function (button) {
        button.addEventListener(
            "click",
            function () {
                selectMenu(
                    button
                );
            }
        );
    }
);

actionSelect.addEventListener(
    "change",
    renderForm
);

form.addEventListener(
    "input",
    function (event) {
        if (
            isListAction() &&
            event.target?.name !== "page"
        ) {
            const pageControl =
                form.elements.namedItem(
                    "page"
                );
            if (pageControl) {
                pageControl.value = "1";
            }
        }
        updateConditionalFields();
    }
);

form.addEventListener(
    "change",
    function (event) {
        if (
            isListAction() &&
            event.target?.name !== "page"
        ) {
            const pageControl =
                form.elements.namedItem(
                    "page"
                );
            if (pageControl) {
                pageControl.value = "1";
            }
        }
        updateConditionalFields();
    }
);

async function refreshCategories(
    headers,
    requestVersion
) {
    try {
        const response =
            await fetch(
                "/api/categories",
                {
                    headers
                }
            );

        const result =
            await response.json();

        if (
            requestVersion ===
                queryVersion &&
            selectedMenuName ===
                "catalog" &&
            response.ok &&
            result?.code ===
                "ok"
        ) {
            renderListResults(
                result,
                menus.catalog[0]
            );
        }
    } catch (_) {
        return;
    }
}

form.addEventListener(
    "submit",
    async function (
        event
    ) {
        event.preventDefault();

        if (
            !selectedAction
                .implemented ||
            !form.reportValidity()
        ) {
            return;
        }

        let request;

        try {
            request =
                buildRequest();
        } catch (error) {
            setMessage(
                error.message,
                "error"
            );
            return;
        }

        const token =
            sessionStorage.getItem(
                "accessToken"
            );

        if (!token) {
            setMessage(
                "관리자 로그인이 필요합니다.",
                "error"
            );
            return;
        }

        if (
            request.method !==
                "GET" &&
            !window.confirm(
                "입력한 내용으로 진행할까요?"
            )
        ) {
            return;
        }

        sendButton.disabled =
            true;

        if (
            request.method === "GET"
        ) {
            clearListResults();
        }

        setMessage(
            "처리 중..."
        );

        const requestVersion =
            queryVersion;

        const requestedAction =
            selectedAction;

        const headers = {
            Authorization:
                `Bearer ${token}`
        };

        if (
            request.body !==
            undefined
        ) {
            headers[
                "Content-Type"
            ] =
                request.bodyFormat ===
                    "text"
                    ? "text/plain"
                    : "application/json";
        }

        try {
            const response =
                await fetch(
                    request.url,
                    {
                        method:
                            request.method,
                        headers,
                        body:
                            request.body ===
                            undefined
                                ? undefined
                                : request
                                    .bodyFormat ===
                                    "text"
                                    ? request.body
                                    : JSON
                                        .stringify(
                                            request.body
                                        )
                    }
                );

            const result =
                await response
                    .json()
                    .catch(
                        () => null
                    );

            if (
                requestVersion !==
                queryVersion
            ) {
                return;
            }

            if (
                response.status ===
                401
            ) {
                sessionStorage
                    .removeItem(
                        "accessToken"
                    );

                window.location
                    .replace(
                        "admin_login.jsp"
                    );

                return;
            }

            if (
                !response.ok ||
                result?.code !==
                    "ok"
            ) {
                const errorMessage =
                    result?.message ||
                    (
                        response.status >=
                            500
                            ? `서버 오류가 발생했습니다. (${response.status}) 백엔드 로그를 확인해 주세요.`
                            : response.status ===
                                403
                                ? "관리자 권한이 없습니다. (403)"
                                : response.status ===
                                    404
                                    ? "API 경로를 찾지 못했습니다. 백엔드 배포와 경로 매핑을 확인해 주세요. (404)"
                                    : `요청에 실패했습니다. (${response.status})`
                    );

                setMessage(
                    errorMessage,
                    "error"
                );

                if (
                    requestedAction.path ===
                        "/sellers/{sellerId}/commission-rate" &&
                    result?.code ===
                        "no"
                ) {
                    setMessage(
                        "해당 판매자의 수수료율을 변경하지 못했습니다. 판매자 ID와 등록된 수수료율을 확인해 주세요.",
                        "error"
                    );
                }

                return;
            }

            if (
                request.method ===
                    "GET" &&
                requestedAction.path ===
                    "/products/{productId}"
            ) {
                if (
                    !renderProductDetail(
                        result
                    )
                ) {
                    setMessage(
                        "상품 상세 응답 형식을 확인해 주세요.",
                        "error"
                    );
                    return;
                }

                setMessage(
                    "상품 상세 조회가 완료되었습니다.",
                    "success"
                );
            } else if (
                request.method ===
                    "GET" &&
                LIST_VIEWS[
                    requestedAction.path
                ]
            ) {
                if (
                    !renderListResults(
                        result,
                        requestedAction
                    )
                ) {
                    setMessage(
                        "조회 응답 형식이 규격서와 다릅니다.",
                        "error"
                    );
                    return;
                }

                setMessage(
                    "조회가 완료되었습니다.",
                    "success"
                );
            } else {
                const completionMessage =
                    successMessage(
                        requestedAction,
                        request
                    );

                setMessage(
                    completionMessage,
                    "success"
                );

                if (
                    request.method !==
                        "GET" &&
                    selectedListActionIndex() >=
                        0
                ) {
                    closeActionDialog();
                    activateListAction();
                    return;
                }

                if (
                    [
                        "/categories",
                        "/categories/{categoryId}"
                    ].includes(
                        requestedAction.path
                    )
                ) {
                    await refreshCategories(
                        headers,
                        requestVersion
                    );
                }
            }
        } catch (_) {
            if (
                requestVersion ===
                queryVersion
            ) {
                setMessage(
                    "서버에 연결할 수 없습니다.",
                    "error"
                );
            }
        } finally {
            sendButton.disabled =
                !selectedAction
                    .implemented;
        }
    }
);

selectMenu(
    menuButtons[0]
);

const logoutButton =
    document.querySelector(
        "#logout-button"
    );

logoutButton.addEventListener(
    "click",
    function () {
        sessionStorage
            .removeItem(
                "accessToken"
            );

        sessionStorage
            .removeItem(
                "role"
            );

        sessionStorage
            .removeItem(
                "adminName"
            );

        window.location.replace(
            logoutButton.dataset
                .loginUrl
        );
    }
);
