import { useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const useSessionExpired = () => {
  const toast = useToast();
  const navigate = useNavigate();

  const showSessionExpired = (
    title = "Phiên đăng nhập đã hết hạn",
    message = "Vui lòng đăng nhập lại để tiếp tục.",
    redirect = true
  ) => {
    toast({
      title,
      description: message,
      status: "warning",
      duration: 4000,
      isClosable: true,
      position: "top",
    });

    if (redirect) {
      setTimeout(() => {
        navigate("/auth/sign-in");
      }, 1000);
    }
  };

  return { showSessionExpired };
};

export default useSessionExpired;
